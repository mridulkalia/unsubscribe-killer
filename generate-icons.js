// Script to generate extension icons
// Run: node generate-icons.js
// Requires: npm install sharp (or use the built-in version)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple SVG template for the icon
const createSVG = (size) => `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#ef4444;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#dc2626;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#grad)" rx="${size * 0.15}"/>
  <text x="${size/2}" y="${size * 0.65}" font-family="Arial, sans-serif" font-size="${size * 0.5}" font-weight="bold" fill="white" text-anchor="middle" dominant-baseline="middle">U</text>
</svg>`;

async function generateIcons() {
  const iconsDir = path.join(__dirname, 'icons');
  
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }

  const sizes = [16, 48, 128];
  
  console.log('Generating icons...');
  
  for (const size of sizes) {
    const svg = createSVG(size);
    const svgPath = path.join(iconsDir, `icon${size}.svg`);
    fs.writeFileSync(svgPath, svg);
    console.log(`Created icon${size}.svg`);
  }

  // Try to convert SVG to PNG using sharp if available
  try {
    const sharp = (await import('sharp')).default;
    console.log('\nConverting SVG to PNG using sharp...');
    
    for (const size of sizes) {
      const svgPath = path.join(iconsDir, `icon${size}.svg`);
      const pngPath = path.join(iconsDir, `icon${size}.png`);
      
      await sharp(svgPath)
        .resize(size, size)
        .png()
        .toFile(pngPath);
      
      console.log(`Created icon${size}.png`);
      
      // Clean up SVG
      fs.unlinkSync(svgPath);
    }
    
    console.log('\n✅ Icons generated successfully!');
  } catch (error) {
    console.log('\n⚠️  Sharp not available. SVG files created.');
    console.log('To convert to PNG:');
    console.log('1. Install sharp: npm install sharp');
    console.log('2. Run this script again');
    console.log('OR use an online converter: https://convertio.co/svg-png/');
  }
}

generateIcons().catch(console.error);

