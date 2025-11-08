import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'inline-background-deps',
      generateBundle(options, bundle) {
        // Find background.js and its dependencies
        const backgroundChunk = bundle['background.js'];
        if (backgroundChunk && backgroundChunk.type === 'chunk') {
          // Find all chunks that background depends on (check imports)
          const depsToInline: Array<{ key: string; chunk: any }> = [];
          
          // Check what background.js imports
          const importMatches = backgroundChunk.code.matchAll(/import[^"']*from\s*["']([^"']+)["']/g);
          for (const match of importMatches) {
            const importPath = match[1];
            // Find the chunk that matches this import
            Object.keys(bundle).forEach(key => {
              const chunk = bundle[key];
              if (chunk.type === 'chunk' && 
                  (key.includes(importPath.split('/').pop() || '') || 
                   importPath.includes(key.replace(/\.js$/, '')))) {
                // Only inline if this chunk is ONLY used by background, not by popup
                const isUsedByPopup = chunk.imports?.some((imp: string) => 
                  bundle[imp]?.isEntry && bundle[imp].facadeModuleId?.includes('popup')
                ) || Object.keys(bundle).some(k => {
                  const b = bundle[k];
                  return b.type === 'chunk' && 
                         b.facadeModuleId?.includes('popup') &&
                         b.imports?.includes(key);
                });
                
                if (!isUsedByPopup) {
                  depsToInline.push({ key, chunk });
                }
              }
            });
          }

          // Also find chunks by name pattern (always inline utils into background, even if popup uses it)
          Object.keys(bundle).forEach(key => {
            const chunk = bundle[key];
            if (chunk.type === 'chunk' && 
                (chunk.name?.includes('utils') || key.includes('utils')) &&
                key !== 'background.js' &&
                !depsToInline.find(d => d.key === key)) {
              // Always inline utils into background (popup will use the separate chunk)
              depsToInline.push({ key, chunk });
            }
          });

          // Inline dependencies into background.js
          depsToInline.forEach(({ key, chunk }) => {
            // Extract export mappings from the chunk
            const exportMatches = chunk.code.match(/export\s*\{([^}]+)\}/);
            const importMatches = backgroundChunk.code.match(/import\s*\{([^}]+)\}\s*from[^"']*["']([^"']+)["']/);
            
            if (exportMatches && importMatches) {
              // Parse exports: "r as S, l as a, S as c, i as g, u as r, o as s"
              const exports = exportMatches[1].split(',').map(e => {
                const parts = e.trim().split(/\s+as\s+/);
                return { original: parts[0].trim(), exported: parts[1]?.trim() || parts[0].trim() };
              });
              
              // Parse imports: "S as r, r as o, s as l, a as u, g as d"
              const imports = importMatches[1].split(',').map(e => {
                const parts = e.trim().split(/\s+as\s+/);
                return { imported: parts[0].trim(), alias: parts[1]?.trim() || parts[0].trim() };
              });
              
              // Create mapping: imported name -> original function name in chunk
              const nameMapping: Record<string, string> = {};
              imports.forEach(imp => {
                const exp = exports.find(e => e.exported === imp.imported);
                if (exp) {
                  nameMapping[imp.alias] = exp.original;
                }
              });
              
              // Replace all uses of aliases with original names in background code
              Object.entries(nameMapping).forEach(([alias, original]) => {
                // Replace function calls: alias() -> original()
                backgroundChunk.code = backgroundChunk.code.replace(
                  new RegExp(`\\b${alias}\\s*\\(`, 'g'),
                  `${original}(`
                );
                // Replace property access: alias. -> original.
                backgroundChunk.code = backgroundChunk.code.replace(
                  new RegExp(`\\b${alias}\\.`, 'g'),
                  `${original}.`
                );
              });
            }
            
            // Remove export statements and keep only the code
            let inlinedCode = chunk.code;
            // Remove export keywords but keep the declarations
            inlinedCode = inlinedCode.replace(/export\s+/g, '');
            // Remove export object
            inlinedCode = inlinedCode.replace(/export\s*\{[^}]*\};?/g, '');
            // Remove export from statements
            inlinedCode = inlinedCode.replace(/export\s*\{[^}]*\}\s*from[^;]+;?/g, '');
            
            // Replace import statement with inlined code
            const importPattern = new RegExp(
              `import[^"']*from\\s*["'][^"']*${key.replace(/\.js$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^"']*["'];?`,
              'g'
            );
            backgroundChunk.code = backgroundChunk.code.replace(importPattern, inlinedCode);
            
            // Also try to replace with relative path patterns
            const relativePattern = new RegExp(
              `import[^"']*from\\s*["']\\./[^"']*${key.replace(/\.js$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^"']*["'];?`,
              'g'
            );
            backgroundChunk.code = backgroundChunk.code.replace(relativePattern, inlinedCode);
            
            // Only remove the dependency chunk if it's NOT used by popup
            // Check if any popup chunk imports this
            const isUsedByPopup = Object.keys(bundle).some(k => {
              const b = bundle[k];
              return b.type === 'chunk' && 
                     (k.includes('popup') || b.facadeModuleId?.includes('popup')) &&
                     (b.imports?.includes(key) || b.code?.includes(key));
            });
            
            if (!isUsedByPopup) {
              delete bundle[key];
            }
          });
        }
      },
    },
    {
      name: 'copy-files',
      closeBundle() {
        // Copy manifest
        copyFileSync(
          resolve(__dirname, 'manifest.json'),
          resolve(__dirname, 'dist/manifest.json')
        );
        
        // Move popup.html to root if it's in src/popup/
        const popupSrc = resolve(__dirname, 'dist/src/popup/index.html');
        const popupDest = resolve(__dirname, 'dist/popup.html');
        if (existsSync(popupSrc)) {
          copyFileSync(popupSrc, popupDest);
          // Update the HTML to point to correct asset paths (relative, not absolute)
          let htmlContent = readFileSync(popupDest, 'utf-8');
          // Fix absolute paths to relative paths
          htmlContent = htmlContent.replace(/src="\/assets\//g, 'src="assets/');
          htmlContent = htmlContent.replace(/href="\/assets\//g, 'href="assets/');
          // Also handle any nested paths
          htmlContent = htmlContent.replace(/src="\.\.\/\.\.\/assets\//g, 'src="assets/');
          htmlContent = htmlContent.replace(/href="\.\.\/\.\.\/assets\//g, 'href="assets/');
          writeFileSync(popupDest, htmlContent);
        }
        
        // Copy icons if they exist
        const iconsDir = resolve(__dirname, 'icons');
        const distIconsDir = resolve(__dirname, 'dist/icons');
        if (existsSync(iconsDir)) {
          if (!existsSync(distIconsDir)) {
            mkdirSync(distIconsDir, { recursive: true });
          }
          ['icon16.png', 'icon48.png', 'icon128.png'].forEach(icon => {
            const src = resolve(iconsDir, icon);
            const dest = resolve(distIconsDir, icon);
            if (existsSync(src)) {
              copyFileSync(src, dest);
            }
          });
        }
      },
    },
  ],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/popup/index.html'),
        content: resolve(__dirname, 'src/content-script/index.ts'),
        background: resolve(__dirname, 'src/background/index.ts'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'content') return 'content.js';
          if (chunkInfo.name === 'background') return 'background.js';
          return 'assets/[name]-[hash].js';
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'index.html') {
            return 'popup.html';
          }
          return 'assets/[name]-[hash].[ext]';
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});

