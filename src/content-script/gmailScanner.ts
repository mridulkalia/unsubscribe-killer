import type { EmailData } from '../shared/types';

export function findUnsubscribeLink(): string | null {
  // Try to find unsubscribe link in email body
  const unsubscribeSelectors = [
    'a[href*="unsubscribe" i]',
    'a[href*="opt-out" i]',
    'a[href*="optout" i]',
    'a[href*="preferences" i]',
    'a[href*="manage" i]',
    'a[href*="email-preferences" i]',
    'a[href*="email_preferences" i]',
  ];

  for (const selector of unsubscribeSelectors) {
    try {
      const link = document.querySelector(selector) as HTMLAnchorElement;
      if (link && link.href && !link.href.startsWith('javascript:')) {
        return link.href;
      }
    } catch (e) {
      // Continue to next selector
    }
  }

  // Also check all links for unsubscribe keywords
  const allLinks = document.querySelectorAll('a[href]');
  const unsubscribeKeywords = [
    'unsubscribe',
    'opt-out',
    'optout',
    'preferences',
    'manage',
    'email-preferences',
    'email_preferences',
    'mailto:unsubscribe',
  ];

  for (const link of allLinks) {
    const href = (link as HTMLAnchorElement).href.toLowerCase();
    const text = (link.textContent || '').toLowerCase();
    const title = (link.getAttribute('title') || '').toLowerCase();
    
    // Skip javascript and mailto links that aren't unsubscribe
    if (href.startsWith('javascript:') || 
        (href.startsWith('mailto:') && !href.includes('unsubscribe'))) {
      continue;
    }
    
    const combinedText = `${href} ${text} ${title}`;
    
    if (unsubscribeKeywords.some(keyword => combinedText.includes(keyword))) {
      return (link as HTMLAnchorElement).href;
    }
  }

  return null;
}

export function extractEmailData(): EmailData | null {
  try {
    // Gmail stores email data in various places
    // Try to get from the email view
    const emailView = document.querySelector('[data-message-id]');
    if (!emailView) return null;

    // Method 1: Extract from Gmail's header structure
    let senderName = '';
    let senderEmail = '';

    // Try to find sender in Gmail's email header
    const senderSelectors = [
      '[email]',
      '[name="from"]',
      '.gD',
      '.go',
      '[class*="from"]',
      '[data-thread-perm-id] + div',
      'h2[class*="hP"]',
      '.hP',
    ];

    for (const selector of senderSelectors) {
      const senderElement = document.querySelector(selector);
      if (senderElement) {
        const emailAttr = senderElement.getAttribute('email');
        if (emailAttr) {
          senderEmail = emailAttr;
          senderName = senderElement.textContent?.trim() || emailAttr;
          break;
        }
      }
    }

    // Method 2: Parse from text content
    if (!senderEmail) {
      const headerElements = document.querySelectorAll('[class*="gD"], [class*="from"], .hP, h2');
      for (const el of headerElements) {
        const text = el.textContent || '';
        // Match email pattern: name <email@domain.com> or just email@domain.com
        const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z]{2,})/);
        if (emailMatch) {
          senderEmail = emailMatch[1];
          // Try to extract name before email
          const nameMatch = text.match(/(.+?)\s*[<\(]?\s*[a-zA-Z0-9._-]+@/);
          if (nameMatch) {
            senderName = nameMatch[1].trim();
          } else {
            senderName = senderEmail;
          }
          break;
        }
      }
    }

    // Method 3: Look in the email body for sender info
    if (!senderEmail) {
      const bodyText = document.body.textContent || '';
      const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z]{2,})/;
      const matches = bodyText.match(emailRegex);
      if (matches) {
        senderEmail = matches[1];
        senderName = senderEmail;
      }
    }

    // Method 4: Try to extract from Gmail's internal data
    if (!senderEmail) {
      try {
        // Gmail sometimes stores data in script tags
        const scripts = document.querySelectorAll('script');
        for (const script of scripts) {
          const content = script.textContent || '';
          if (content.includes('"from"') || content.includes('"email"')) {
            const emailMatch = content.match(/"email"\s*:\s*"([^"]+)"/);
            if (emailMatch) {
              senderEmail = emailMatch[1];
              const nameMatch = content.match(/"name"\s*:\s*"([^"]+)"/);
              senderName = nameMatch ? nameMatch[1] : senderEmail;
              break;
            }
          }
        }
      } catch (e) {
        // Ignore errors
      }
    }

    if (!senderEmail) return null;

    const unsubscribeUrl = findUnsubscribeLink();

    return {
      senderName: senderName || senderEmail,
      senderEmail,
      unsubscribeUrl: unsubscribeUrl || undefined,
    };
  } catch (error) {
    console.error('Error extracting email data:', error);
    return null;
  }
}

export function isEmailViewOpen(): boolean {
  // Check if we're viewing an email (not just the inbox)
  const indicators = [
    '[data-message-id]',
    '[role="main"] [aria-label*="Message"]',
    '.nH.if',
    '[class*="message"]',
    'div[data-thread-id]',
  ];

  for (const selector of indicators) {
    if (document.querySelector(selector)) {
      return true;
    }
  }

  // Also check URL - Gmail uses hash navigation
  const hash = window.location.hash;
  if (hash && (hash.includes('/inbox/') || hash.includes('/thread/'))) {
    return true;
  }

  return false;
}
