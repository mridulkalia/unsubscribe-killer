import type { EmailData } from '../shared/types';

let panelContainer: HTMLDivElement | null = null;
let blockCheckbox: HTMLInputElement | null = null;

const panelStyles = `
  #unsubscribe-killer-panel {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 999999;
    background: linear-gradient(135deg, #ffffff 0%, #f9fafb 100%);
    border-radius: 12px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.1);
    border: 1px solid #e5e7eb;
    padding: 20px;
    width: 360px;
    max-width: calc(100vw - 2rem);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    animation: slideInRight 0.3s ease-out;
  }
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  #unsubscribe-killer-panel .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid #f3f4f6;
  }
  #unsubscribe-killer-panel .header-content {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  #unsubscribe-killer-panel .icon {
    width: 32px;
    height: 32px;
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: bold;
    font-size: 18px;
  }
  #unsubscribe-killer-panel h3 {
    font-size: 16px;
    font-weight: 700;
    color: #111827;
    margin: 0;
    letter-spacing: -0.02em;
  }
  #unsubscribe-killer-panel .close-btn {
    background: #f3f4f6;
    border: none;
    color: #6b7280;
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: 6px;
    transition: all 0.2s;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  #unsubscribe-killer-panel .close-btn:hover {
    background: #e5e7eb;
    color: #374151;
  }
  #unsubscribe-killer-panel .sender-info {
    margin-bottom: 16px;
    padding: 12px;
    background: #f9fafb;
    border-radius: 8px;
    border: 1px solid #e5e7eb;
  }
  #unsubscribe-killer-panel .sender-label {
    font-size: 11px;
    color: #6b7280;
    margin-bottom: 6px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  #unsubscribe-killer-panel .sender-name {
    font-size: 15px;
    font-weight: 600;
    color: #111827;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-bottom: 4px;
  }
  #unsubscribe-killer-panel .sender-email {
    font-size: 13px;
    color: #6b7280;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  #unsubscribe-killer-panel .actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  #unsubscribe-killer-panel .btn-primary {
    width: 100%;
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
    color: white;
    font-size: 14px;
    font-weight: 600;
    padding: 12px 16px;
    border-radius: 8px;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.3);
  }
  #unsubscribe-killer-panel .btn-primary:hover {
    background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
    box-shadow: 0 6px 8px -1px rgba(37, 99, 235, 0.4);
    transform: translateY(-1px);
  }
  #unsubscribe-killer-panel .btn-primary:active {
    transform: translateY(0);
  }
  #unsubscribe-killer-panel .checkbox-label {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    padding: 10px;
    border-radius: 8px;
    transition: all 0.2s;
    border: 1px solid #e5e7eb;
    background: white;
  }
  #unsubscribe-killer-panel .checkbox-label:hover {
    background: #f9fafb;
    border-color: #d1d5db;
  }
  #unsubscribe-killer-panel .checkbox-label input {
    width: 18px;
    height: 18px;
    cursor: pointer;
    accent-color: #2563eb;
  }
  #unsubscribe-killer-panel .checkbox-label span {
    font-size: 13px;
    color: #374151;
    font-weight: 500;
  }
  #unsubscribe-killer-panel .btn-secondary {
    width: 100%;
    background: white;
    color: #4b5563;
    font-size: 13px;
    font-weight: 500;
    padding: 10px 16px;
    border-radius: 8px;
    border: 1px solid #e5e7eb;
    cursor: pointer;
    transition: all 0.2s;
  }
  #unsubscribe-killer-panel .btn-secondary:hover {
    color: #111827;
    background: #f9fafb;
    border-color: #d1d5db;
  }
  #unsubscribe-killer-panel .tagline {
    font-size: 11px;
    color: #9ca3af;
    text-align: center;
    margin-top: 8px;
    font-style: italic;
  }
`;

function injectStyles(): void {
  if (document.getElementById('unsubscribe-killer-styles')) {
    return;
  }

  const styleSheet = document.createElement('style');
  styleSheet.id = 'unsubscribe-killer-styles';
  styleSheet.textContent = panelStyles;
  document.head.appendChild(styleSheet);
}

export function injectUnsubscribePanel(
  emailData: EmailData,
  callbacks: {
    onUnsubscribe: () => void;
    onBlock: (block: boolean) => void;
    onAddRule: () => void;
    onClose: () => void;
  }
): void {
  // Remove existing panel if any
  removeUnsubscribePanel();

  // Inject styles
  injectStyles();

  // Create panel
  panelContainer = document.createElement('div');
  panelContainer.id = 'unsubscribe-killer-panel';

  panelContainer.innerHTML = `
    <div class="header">
      <div class="header-content">
        <div class="icon">U</div>
        <h3>Unsubscribe Killer</h3>
      </div>
      <button class="close-btn" aria-label="Close">×</button>
    </div>
    <div class="sender-info">
      <p class="sender-label">From</p>
      <p class="sender-name" title="${emailData.senderName}">${escapeHtml(emailData.senderName)}</p>
      <p class="sender-email" title="${emailData.senderEmail}">${escapeHtml(emailData.senderEmail)}</p>
    </div>
    <div class="actions">
      <button class="btn-primary">🚫 Unsubscribe in one tap</button>
      <label class="checkbox-label">
        <input type="checkbox" id="block-checkbox">
        <span>🛡️ Autoblock future emails from this sender</span>
      </label>
      <button class="btn-secondary">⚙️ Add to auto-unsubscribe rules</button>
    </div>
    <p class="tagline">Take control of your inbox</p>
  `;

  // Attach event listeners
  const closeBtn = panelContainer.querySelector('.close-btn') as HTMLButtonElement;
  const unsubscribeBtn = panelContainer.querySelector('.btn-primary') as HTMLButtonElement;
  const addRuleBtn = panelContainer.querySelector('.btn-secondary') as HTMLButtonElement;
  blockCheckbox = panelContainer.querySelector('#block-checkbox') as HTMLInputElement;

  closeBtn.addEventListener('click', callbacks.onClose);
  unsubscribeBtn.addEventListener('click', callbacks.onUnsubscribe);
  addRuleBtn.addEventListener('click', callbacks.onAddRule);
  blockCheckbox.addEventListener('change', (e) => {
    callbacks.onBlock((e.target as HTMLInputElement).checked);
  });

  // Close on outside click
  const handleOutsideClick = (e: MouseEvent) => {
    if (panelContainer && !panelContainer.contains(e.target as Node)) {
      callbacks.onClose();
      document.removeEventListener('click', handleOutsideClick);
    }
  };
  setTimeout(() => {
    document.addEventListener('click', handleOutsideClick);
  }, 100);

  document.body.appendChild(panelContainer);
}

export function removeUnsubscribePanel(): void {
  if (panelContainer && panelContainer.parentNode) {
    panelContainer.parentNode.removeChild(panelContainer);
    panelContainer = null;
    blockCheckbox = null;
  }
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
