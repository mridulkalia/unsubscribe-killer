import type { EmailData, Analytics } from '../shared/types';
import { saveSender, getStoredSenders, removeSender } from '../shared/utils';
import { STORAGE_KEYS } from '../shared/utils';

export async function handleUnsubscribe(emailData: EmailData): Promise<boolean> {
  if (!emailData.unsubscribeUrl) {
    return false;
  }

  try {
    // Attempt to unsubscribe via the URL
    const response = await fetch(emailData.unsubscribeUrl, {
      method: 'GET',
      mode: 'no-cors', // Many unsubscribe links don't support CORS
      credentials: 'omit',
    });

    // Since we're using no-cors, we can't read the response
    // But we'll assume success if no error was thrown
    
    // Update analytics
    const analyticsResult = await chrome.storage.sync.get(STORAGE_KEYS.ANALYTICS);
    const analytics: Analytics = analyticsResult[STORAGE_KEYS.ANALYTICS] || {
      totalUnsubscribed: 0,
      totalBlocked: 0,
      totalAutoBlocked: 0,
    };
    
    analytics.totalUnsubscribed += 1;
    await chrome.storage.sync.set({ [STORAGE_KEYS.ANALYTICS]: analytics });

    // Remove from senders list
    await removeSender(emailData.senderEmail);

    return true;
  } catch (error) {
    console.error('Error unsubscribing:', error);
    
    // Even if the fetch fails, we can still mark it as unsubscribed locally
    await removeSender(emailData.senderEmail);
    
    return false;
  }
}

export async function processEmailDetection(emailData: EmailData): Promise<void> {
  await saveSender({
    name: emailData.senderName,
    email: emailData.senderEmail,
    unsubscribeUrl: emailData.unsubscribeUrl,
    detectedAt: Date.now(),
    emailCount: 1,
    lastEmailDate: Date.now(),
  });
}

