import type { EmailData } from '../shared/types';

export interface InboxEmailItem {
  element: HTMLElement;
  senderEmail: string;
  senderName: string;
  unsubscribeUrl?: string;
  messageId?: string;
}

// Cache to avoid re-processing same emails
const processedEmails = new Set<string>();

export function scanInboxForUnsubscribeEmails(): InboxEmailItem[] {
  const emailItems: InboxEmailItem[] = [];
  
  // Gmail inbox list selectors (various Gmail layouts)
  const inboxSelectors = [
    'tr[role="row"]', // Standard inbox rows
    'div[role="main"] tr', // Alternative layout
    '[data-thread-id]', // Thread-based view
    '.zA', // Gmail class for email rows
  ];

  let emailRows: NodeListOf<Element> | null = null;
  
  for (const selector of inboxSelectors) {
    emailRows = document.querySelectorAll(selector);
    if (emailRows.length > 0) break;
  }

  if (!emailRows || emailRows.length === 0) {
    return emailItems;
  }

  emailRows.forEach((row) => {
    try {
      const emailData = extractEmailFromRow(row as HTMLElement);
      if (emailData) {
        const cacheKey = `${emailData.senderEmail}-${emailData.messageId || 'unknown'}`;
        if (!processedEmails.has(cacheKey)) {
          emailItems.push(emailData);
          processedEmails.add(cacheKey);
        }
      }
    } catch (error) {
      // Skip invalid rows
    }
  });

  return emailItems;
}

function extractEmailFromRow(row: HTMLElement): InboxEmailItem | null {
  // Try to extract sender email from various Gmail structures
  let senderEmail = '';
  let senderName = '';
  let messageId = '';

  // Method 1: Look for email attribute
  const emailElement = row.querySelector('[email]');
  if (emailElement) {
    senderEmail = emailElement.getAttribute('email') || '';
    senderName = emailElement.textContent?.trim() || senderEmail;
  }

  // Method 2: Extract from text content
  if (!senderEmail) {
    const senderText = row.textContent || '';
    const emailMatch = senderText.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z]{2,})/);
    if (emailMatch) {
      senderEmail = emailMatch[1];
      // Try to get name before email
      const nameMatch = senderText.match(/(.+?)\s*[<\(]?\s*[a-zA-Z0-9._-]+@/);
      senderName = nameMatch ? nameMatch[1].trim() : senderEmail;
    }
  }

  // Method 3: Look in specific Gmail classes
  if (!senderEmail) {
    const senderCells = row.querySelectorAll('td, div');
    for (const cell of senderCells) {
      const text = cell.textContent || '';
      const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z]{2,})/);
      if (emailMatch) {
        senderEmail = emailMatch[1];
        senderName = text.replace(emailMatch[0], '').trim() || senderEmail;
        break;
      }
    }
  }

  if (!senderEmail) {
    return null;
  }

  // Extract message/thread ID
  const threadId = row.getAttribute('data-thread-id') || 
                   row.getAttribute('data-legacy-thread-id') ||
                   row.querySelector('[data-thread-id]')?.getAttribute('data-thread-id') || '';
  messageId = threadId;

  // Check for unsubscribe link in preview text
  const previewText = row.textContent || '';
  const unsubscribeUrl = findUnsubscribeInText(previewText, row);

  return {
    element: row,
    senderEmail,
    senderName: senderName || senderEmail,
    unsubscribeUrl,
    messageId,
  };
}

function findUnsubscribeInText(text: string, element: HTMLElement): string | undefined {
  // Look for unsubscribe links in the email preview
  const unsubscribeKeywords = [
    'unsubscribe',
    'opt-out',
    'optout',
    'preferences',
    'manage',
    'email-preferences',
  ];

  const lowerText = text.toLowerCase();
  
  // Check if text contains unsubscribe keywords
  if (!unsubscribeKeywords.some(keyword => lowerText.includes(keyword))) {
    return undefined;
  }

  // Look for links in the row
  const links = element.querySelectorAll('a[href]');
  for (const link of links) {
    const href = (link as HTMLAnchorElement).href.toLowerCase();
    const linkText = (link.textContent || '').toLowerCase();
    
    if (unsubscribeKeywords.some(keyword => 
      href.includes(keyword) || linkText.includes(keyword)
    )) {
      return (link as HTMLAnchorElement).href;
    }
  }

  return undefined;
}

export function clearProcessedCache(): void {
  processedEmails.clear();
}

