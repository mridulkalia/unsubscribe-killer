# Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Extension
```bash
npm run build
```

### 3. Load in Chrome/Edge
1. Open `chrome://extensions/` (or `edge://extensions/`)
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `dist` folder

## ✨ What's New

### Enhanced Features
- 🎨 **Beautiful UI**: Modern gradient design with smooth animations
- 🔍 **Search & Sort**: Find and organize senders easily
- 🔔 **Toast Notifications**: Get instant feedback on actions
- ✅ **Confirmation Dialogs**: Safe bulk operations
- 📊 **Better Analytics**: Track your progress visually
- 🎯 **Improved Detection**: Better email and unsubscribe link detection

### UI Improvements
- Gradient header with icon
- Card-based sender list
- Loading states and animations
- Empty states with helpful messages
- Responsive design

## 🎯 Usage Tips

1. **In Gmail**: Just open any email - the panel appears automatically
2. **Dashboard**: Click the extension icon to manage all senders
3. **Search**: Type in the search bar to find specific senders
4. **Batch Actions**: Select multiple senders and unsubscribe all at once
5. **Auto-Block**: Toggle auto-block to automatically archive future emails

## 🐛 Troubleshooting

**Panel not showing?**
- Make sure you're viewing an email (not just the inbox)
- Wait a moment for Gmail to load
- Check browser console for errors

**Icons missing?**
- Run `npm run icons` to regenerate icons
- Icons are already included in the `dist/icons/` folder

**Build errors?**
- Make sure all dependencies are installed: `npm install`
- Check Node.js version (requires 18+)

## 📝 Next Steps

- Open Gmail and start using the extension
- Check the dashboard to see detected senders
- Customize auto-block rules as needed

Enjoy a cleaner inbox! 🎉

