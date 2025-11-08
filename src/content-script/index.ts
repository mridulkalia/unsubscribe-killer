import { extractEmailData, isEmailViewOpen } from './gmailScanner';
import { injectUnsubscribePanel, removeUnsubscribePanel } from './uiInjector';
import { scanInboxForUnsubscribeEmails, clearProcessedCache } from './inboxScanner';
import { injectInboxBadges, removeInboxBadges, updateBadgeForElement } from './inboxUI';
import type { EmailData, MessagePayload } from '../shared/types';

let currentEmailData: EmailData | null = null;
let lastProcessedEmailId: string | null = null;
let inboxScanInterval: number | null = null;

function getCurrentEmailId(): string | null {
  const messageIdElement = document.querySelector('[data-message-id]');
  if (messageIdElement) {
    return messageIdElement.getAttribute('data-message-id');
  }
  
  // Alternative: use URL hash or other Gmail-specific identifiers
  const urlMatch = window.location.hash.match(/\/[a-z0-9]+$/);
  if (urlMatch) {
    return urlMatch[0].substring(1);
  }
  
  return null;
}

function processEmail(): void {
  if (!isEmailViewOpen()) {
    removeUnsubscribePanel();
    return;
  }

  const emailId = getCurrentEmailId();
  if (!emailId || emailId === lastProcessedEmailId) {
    return;
  }

  lastProcessedEmailId = emailId;

  // Wait a bit for Gmail to fully render the email
  setTimeout(() => {
    const emailData = extractEmailData();
    
    if (!emailData) {
      removeUnsubscribePanel();
      return;
    }

    // Check if this sender is already blocked
    chrome.storage.sync.get(['unsubscribe_killer_rules'], (result) => {
      const rules = result.unsubscribe_killer_rules || [];
      const isBlocked = rules.some((r: any) => r.senderEmail === emailData.senderEmail && r.autoBlock);
      
      if (isBlocked) {
        // Auto-archive or mark as read if blocked
        const archiveButton = document.querySelector('[aria-label*="Archive"], [title*="Archive"]') as HTMLElement;
        if (archiveButton) {
          archiveButton.click();
        }
        return;
      }

      currentEmailData = emailData;

      // Send to background script to store
      chrome.runtime.sendMessage<MessagePayload>({
        type: 'EMAIL_DETECTED',
        data: emailData,
      });

      // Inject UI panel
      injectUnsubscribePanel(emailData, {
        onUnsubscribe: () => {
          if (emailData.unsubscribeUrl) {
            chrome.runtime.sendMessage<MessagePayload>({
              type: 'UNSUBSCRIBE_REQUEST',
              data: emailData,
            });
          }
          removeUnsubscribePanel();
        },
        onBlock: (block: boolean) => {
          chrome.runtime.sendMessage<MessagePayload>({
            type: 'BLOCK_SENDER',
            data: { senderEmail: emailData.senderEmail },
          });
        },
        onAddRule: () => {
          chrome.runtime.sendMessage<MessagePayload>({
            type: 'BLOCK_SENDER',
            data: { senderEmail: emailData.senderEmail },
          });
          removeUnsubscribePanel();
        },
        onClose: () => {
          removeUnsubscribePanel();
        },
      });
    });
  }, 500);
}

// Scan inbox for unsubscribe-able emails
function scanInbox(): void {
  // Only scan if we're on inbox/list view, not email view
  if (isEmailViewOpen()) {
    removeInboxBadges();
    return;
  }

  try {
    const emailItems = scanInboxForUnsubscribeEmails();
    if (emailItems.length > 0) {
      injectInboxBadges(emailItems);
      
      // Also send to background for storage
      emailItems.forEach((item) => {
        chrome.runtime.sendMessage<MessagePayload>({
          type: 'EMAIL_DETECTED',
          data: {
            senderEmail: item.senderEmail,
            senderName: item.senderName,
            unsubscribeUrl: item.unsubscribeUrl,
          },
        });
      });
    }
  } catch (error) {
    console.error('Error scanning inbox:', error);
  }
}

// Observe Gmail DOM changes
const observer = new MutationObserver(() => {
  processEmail();
  // Also scan inbox when DOM changes
  if (!isEmailViewOpen()) {
    scanInbox();
  }
});

// Start observing when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
    processEmail();
    // Initial inbox scan
    setTimeout(scanInbox, 1000);
    // Periodic inbox scan (every 3 seconds)
    inboxScanInterval = window.setInterval(scanInbox, 3000);
  });
} else {
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
  processEmail();
  // Initial inbox scan
  setTimeout(scanInbox, 1000);
  // Periodic inbox scan (every 3 seconds)
  inboxScanInterval = window.setInterval(scanInbox, 3000);
}

// Also listen for URL changes (Gmail uses hash navigation)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(processEmail, 300);
    // Clear cache and rescan inbox on navigation
    clearProcessedCache();
    setTimeout(scanInbox, 500);
  }
}).observe(document, { subtree: true, childList: true });

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message: MessagePayload) => {
  if (message.type === 'UNSUBSCRIBE_REQUEST') {
    // Handle unsubscribe confirmation if needed
    removeUnsubscribePanel();
  }
});

