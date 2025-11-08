import type { InboxEmailItem } from './inboxScanner';
import type { EmailData, MessagePayload } from '../shared/types';

const injectedBadges = new Map<HTMLElement, HTMLElement>();

const badgeStyles = `
  .unsubscribe-killer-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    margin-left: 8px;
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: white;
    font-size: 11px;
    font-weight: 600;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    position: relative;
  }
  .unsubscribe-killer-badge:hover {
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    transform: translateY(-1px);
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.15);
  }
  .unsubscribe-killer-badge:active {
    transform: translateY(0);
  }
  .unsubscribe-killer-badge.processing {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .unsubscribe-killer-quick-menu {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 4px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
    border: 1px solid #e5e7eb;
    padding: 8px;
    min-width: 200px;
    z-index: 10000;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    animation: slideDown 0.2s ease-out;
  }
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  .unsubscribe-killer-quick-menu-item {
    padding: 8px 12px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    transition: background-color 0.2s;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .unsubscribe-killer-quick-menu-item:hover {
    background: #f3f4f6;
  }
  .unsubscribe-killer-quick-menu-item.danger {
    color: #dc2626;
  }
  .unsubscribe-killer-quick-menu-item.danger:hover {
    background: #fee2e2;
  }
`;

function injectStyles(): void {
  if (document.getElementById('unsubscribe-killer-inbox-styles')) {
    return;
  }

  const styleSheet = document.createElement('style');
  styleSheet.id = 'unsubscribe-killer-inbox-styles';
  styleSheet.textContent = badgeStyles;
  document.head.appendChild(styleSheet);
}

export function injectInboxBadges(emailItems: InboxEmailItem[]): void {
  injectStyles();

  emailItems.forEach((item) => {
    if (injectedBadges.has(item.element)) {
      return; // Already has badge
    }

    // Find the best place to inject the badge (usually near sender name)
    const badgeContainer = findBadgeContainer(item.element);
    if (!badgeContainer) return;

    // Create badge
    const badge = document.createElement('span');
    badge.className = 'unsubscribe-killer-badge';
    badge.textContent = '🚫 Unsubscribe';
    badge.title = `Unsubscribe from ${item.senderName}`;

    // Create quick menu
    const menu = createQuickMenu(item);

    let menuVisible = false;
    
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      
      if (menuVisible) {
        menu.remove();
        menuVisible = false;
      } else {
        // Position menu
        const rect = badge.getBoundingClientRect();
        menu.style.position = 'fixed';
        menu.style.top = `${rect.bottom + window.scrollY + 4}px`;
        menu.style.left = `${rect.right + window.scrollX - 200}px`;
        
        document.body.appendChild(menu);
        menuVisible = true;

        // Close on outside click
        const closeMenu = (e: MouseEvent) => {
          if (!menu.contains(e.target as Node) && !badge.contains(e.target as Node)) {
            menu.remove();
            menuVisible = false;
            document.removeEventListener('click', closeMenu);
          }
        };
        setTimeout(() => document.addEventListener('click', closeMenu), 0);
      }
    });

    badgeContainer.appendChild(badge);
    injectedBadges.set(item.element, badge);
  });
}

function findBadgeContainer(element: HTMLElement): HTMLElement | null {
  // Try to find sender name cell/container
  const selectors = [
    'td:first-child',
    'div[class*="sender"]',
    'span[email]',
    '.yW span',
    '.yW',
    'td',
  ];

  for (const selector of selectors) {
    const container = element.querySelector(selector);
    if (container && container.textContent) {
      return container as HTMLElement;
    }
  }

  // Fallback: use the row itself
  return element;
}

function createQuickMenu(item: InboxEmailItem): HTMLElement {
  const menu = document.createElement('div');
  menu.className = 'unsubscribe-killer-quick-menu';

  if (item.unsubscribeUrl) {
    const unsubscribeBtn = document.createElement('div');
    unsubscribeBtn.className = 'unsubscribe-killer-quick-menu-item danger';
    unsubscribeBtn.innerHTML = '🚫 <span>Unsubscribe</span>';
    unsubscribeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleQuickUnsubscribe(item);
      menu.remove();
    });
    menu.appendChild(unsubscribeBtn);
  }

  const blockBtn = document.createElement('div');
  blockBtn.className = 'unsubscribe-killer-quick-menu-item';
  blockBtn.innerHTML = '🛡️ <span>Block Future Emails</span>';
  blockBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    handleQuickBlock(item);
    menu.remove();
  });
  menu.appendChild(blockBtn);

  const viewBtn = document.createElement('div');
  viewBtn.className = 'unsubscribe-killer-quick-menu-item';
  viewBtn.innerHTML = '👁️ <span>View in Dashboard</span>';
  viewBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    chrome.runtime.sendMessage<MessagePayload>({
      type: 'EMAIL_DETECTED',
      data: {
        senderEmail: item.senderEmail,
        senderName: item.senderName,
        unsubscribeUrl: item.unsubscribeUrl,
      },
    });
    // Open extension popup (if possible)
    menu.remove();
  });
  menu.appendChild(viewBtn);

  return menu;
}

function handleQuickUnsubscribe(item: InboxEmailItem): void {
  const badge = injectedBadges.get(item.element);
  if (badge) {
    badge.classList.add('processing');
    badge.textContent = '⏳ Processing...';
  }

  const emailData: EmailData = {
    senderEmail: item.senderEmail,
    senderName: item.senderName,
    unsubscribeUrl: item.unsubscribeUrl,
  };

  chrome.runtime.sendMessage<MessagePayload>({
    type: 'UNSUBSCRIBE_REQUEST',
    data: emailData,
  }, (response) => {
    if (badge) {
      if (response && response.success) {
        badge.textContent = '✅ Unsubscribed';
        badge.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
        setTimeout(() => {
          badge.remove();
          injectedBadges.delete(item.element);
        }, 2000);
      } else {
        badge.textContent = '❌ Failed';
        badge.classList.remove('processing');
        setTimeout(() => {
          badge.textContent = '🚫 Unsubscribe';
          badge.classList.remove('processing');
        }, 2000);
      }
    }
  });
}

function handleQuickBlock(item: InboxEmailItem): void {
  chrome.runtime.sendMessage<MessagePayload>({
    type: 'BLOCK_SENDER',
    data: {
      senderEmail: item.senderEmail,
      senderName: item.senderName,
    },
  });

  const badge = injectedBadges.get(item.element);
  if (badge) {
    badge.textContent = '🛡️ Blocked';
    badge.style.background = 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)';
  }
}

export function removeInboxBadges(): void {
  injectedBadges.forEach((badge) => badge.remove());
  injectedBadges.clear();
}

export function updateBadgeForElement(element: HTMLElement): void {
  // Remove old badge if element changed
  if (injectedBadges.has(element)) {
    injectedBadges.get(element)?.remove();
    injectedBadges.delete(element);
  }
}

