# Unsubscribe Killer

A Chrome/Edge browser extension that helps you easily unsubscribe from marketing and newsletter emails in Gmail with batch actions and auto-blocking capabilities.

## Features

### Core Functionality
- **🆕 Inbox-Level Detection**: Automatically scans your Gmail inbox and shows unsubscribe badges directly on email list items - no need to open each email!
- **Automatic Email Detection**: Intelligently detects marketing/newsletter emails in Gmail with multiple detection methods
- **Advanced Unsubscribe Link Detection**: Finds unsubscribe links in email headers, body, and various formats (unsubscribe, opt-out, preferences, etc.)
- **Beautiful Floating Panel UI**: Modern, gradient-styled panel that appears when viewing subscription emails with smooth animations
- **Quick Unsubscribe Badges**: Red badges appear next to subscription emails in your inbox for instant unsubscribe access
- **Batch Actions**: Unsubscribe from multiple senders at once via the popup dashboard
- **Auto-Block Rules**: Automatically archive emails from blocked senders
- **Comprehensive Analytics**: Track total unsubscribed, blocked, and auto-blocked emails

### Enhanced UI Features
- **Search & Filter**: Quickly find specific senders in your list
- **Smart Sorting**: Sort by name, frequency, email count, or most recent
- **Toast Notifications**: Get instant feedback on actions with beautiful toast messages
- **Confirmation Dialogs**: Safe bulk operations with confirmation prompts
- **Loading States**: Visual feedback during processing
- **Responsive Design**: Beautiful gradient backgrounds and modern card-based UI
- **Empty States**: Helpful messages when no emails are detected

### User Experience
- **One-Click Unsubscribe**: Unsubscribe from emails with a single tap
- **Auto-Block Toggle**: Easily enable/disable auto-blocking for specific senders
- **Email Frequency Tracking**: See how often you receive emails from each sender
- **Multi-Select**: Select multiple senders for batch operations
- **Privacy-First**: All data stored locally using Chrome's sync storage - no external servers

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: TailwindCSS
- **Build Tool**: Vite
- **Extension API**: Manifest V3
- **Storage**: chrome.storage.sync

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm/yarn
- Chrome or Edge browser

### Installation

1. **Clone or download this repository**

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Generate extension icons** (automatically created):
   ```bash
   npm run icons
   ```
   This will automatically generate all required icon sizes. Icons are already included in the repository.

4. **Build the extension**:
   ```bash
   npm run build
   ```

5. **Load the extension in Chrome/Edge**:
   - Open Chrome/Edge and navigate to `chrome://extensions/` (or `edge://extensions/`)
   - Enable "Developer mode" (toggle in the top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

### Development

For development with auto-rebuild on file changes:

```bash
npm run dev
```

After making changes, reload the extension in `chrome://extensions/` by clicking the reload icon.

## Usage

### In Gmail Inbox (NEW!)

1. **Open Gmail** in your browser
2. **Wait 1-2 seconds** - The extension automatically scans your inbox
3. **Look for red badges** - Subscription emails will show a "🚫 Unsubscribe" badge next to the sender name
4. **Click the badge** - A quick menu appears with options:
   - **🚫 Unsubscribe** - Instantly unsubscribe (if link found)
   - **🛡️ Block Future Emails** - Auto-block this sender
   - **👁️ View in Dashboard** - See details in extension popup
5. **Unsubscribe directly** - No need to open emails! Just click the badge and unsubscribe

### In Email View

1. **Open any email** - The extension will automatically detect if it's a marketing/newsletter email
2. **Unsubscribe Panel**: When a subscription email is detected, a beautiful floating panel will appear in the top-right corner with:
   - Sender information in a styled card
   - "🚫 Unsubscribe in one tap" button with gradient styling
   - "🛡️ Autoblock future emails" toggle
   - "⚙️ Add to auto-unsubscribe rules" option
   - Click outside the panel or the × button to close

### Batch Dashboard

Click the extension icon in your browser toolbar to open the dashboard:

- **Search**: Use the search bar to quickly find specific senders
- **Sort**: Choose from multiple sorting options (Most Recent, Name, Frequency, Email Count)
- **View Analytics**: See your total unsubscribed, blocked, and auto-blocked counts
- **Multi-Select**: Check boxes to select multiple senders
- **Batch Unsubscribe**: Click "Unsubscribe All" to unsubscribe from all selected senders (with confirmation)
- **Individual Actions**: Unsubscribe or block individual senders
- **Email Statistics**: See frequency and email count for each sender

## Project Structure

```
/
├── src/
│   ├── content-script/     # Gmail DOM scanning and UI injection
│   │   ├── gmailScanner.ts
│   │   ├── inboxScanner.ts  # NEW: Scans inbox list for unsubscribe emails
│   │   ├── inboxUI.ts       # NEW: Inbox badges and quick menu
│   │   ├── uiInjector.ts
│   │   └── index.ts
│   ├── background/         # Service worker for unsubscribe handling
│   │   ├── unsubscribeHandler.ts
│   │   ├── ruleEngine.ts
│   │   └── index.ts
│   ├── popup/             # React dashboard UI
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.html
│   │   ├── index.css
│   │   └── components/
│   │       ├── Toast.tsx
│   │       └── ConfirmDialog.tsx
│   └── shared/            # Shared types and utilities
│       ├── types.ts
│       └── utils.ts
├── icons/                 # Extension icons (auto-generated)
├── generate-icons.js      # Icon generation script
├── manifest.json          # Extension manifest (MV3)
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## How It Works

1. **Content Script**: 
   - **🆕 Inbox Scanner**: Continuously scans Gmail inbox list for subscription emails
   - **🆕 Inbox Badges**: Injects unsubscribe badges directly on email list items
   - Observes Gmail's DOM using MutationObserver
   - Detects when emails are opened
   - Extracts sender information and unsubscribe links
   - Injects a floating UI panel when subscription emails are detected

2. **Background Service Worker**:
   - Handles unsubscribe requests via fetch API
   - Manages auto-block rules
   - Stores sender data and analytics in chrome.storage.sync

3. **Popup Dashboard**:
   - React-based UI for batch management
   - Displays all detected senders with statistics
   - Allows multi-select and bulk unsubscribe actions

## Privacy & Security

- All data is stored locally in your browser using `chrome.storage.sync`
- No data is sent to external servers
- Unsubscribe requests are made directly from your browser to the email sender's unsubscribe endpoint
- The extension only runs on `mail.google.com`

## Limitations

- Works only with Gmail web interface (not mobile apps)
- Unsubscribe link detection relies on common patterns and may not catch all cases
- Some unsubscribe links may require additional steps (like logging in) that the extension cannot automate

## Troubleshooting

**Extension not detecting emails?**
- Make sure you're using Gmail web interface (not mobile app)
- Reload the extension after making changes
- Check browser console for any errors

**Unsubscribe not working?**
- Some unsubscribe links require additional authentication
- Check if the unsubscribe URL is accessible
- The extension will still mark it as unsubscribed locally even if the request fails

**UI panel not appearing?**
- Ensure you're viewing an email (not just the inbox list)
- Wait a moment for Gmail to fully render the email
- Check if the sender is already blocked (blocked emails are auto-archived)

## License

MIT License - feel free to use and modify as needed.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

