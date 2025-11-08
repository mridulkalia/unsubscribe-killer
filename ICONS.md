# Creating Extension Icons

The extension requires three icon files in PNG format:

- `icons/icon16.png` - 16x16 pixels (toolbar icon)
- `icons/icon48.png` - 48x48 pixels (extension management page)
- `icons/icon128.png` - 128x128 pixels (Chrome Web Store)

## Quick Options

### Option 1: Use an Online Icon Generator
1. Visit https://www.favicon-generator.org/ or similar
2. Upload or create a simple icon (suggested: red "U" or "X" symbol)
3. Download the generated icons
4. Rename and place them in the `icons/` directory

### Option 2: Create Manually
1. Use any image editor (Photoshop, GIMP, Figma, Canva, etc.)
2. Create a 128x128 pixel image
3. Design a simple icon (e.g., red circle with white "U" or "X")
4. Export as PNG and resize to create all three sizes

### Option 3: Use a Simple Text-Based Icon
You can create a simple SVG and convert it to PNG:

```svg
<svg width="128" height="128" xmlns="http://www.w3.org/2000/svg">
  <rect width="128" height="128" fill="#ef4444" rx="20"/>
  <text x="64" y="85" font-family="Arial, sans-serif" font-size="70" font-weight="bold" fill="white" text-anchor="middle">U</text>
</svg>
```

Convert this SVG to PNG at the three required sizes using:
- Online tool: https://convertio.co/svg-png/
- Command line: `convert icon.svg -resize 16x16 icon16.png` (ImageMagick)

### Option 4: Skip Icons (For Testing)
The extension will work without icons, but you'll see a default/blank icon in the browser toolbar. You can add icons later.

