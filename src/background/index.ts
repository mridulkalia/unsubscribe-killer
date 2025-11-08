import type { MessagePayload, EmailData } from '../shared/types';
import { handleUnsubscribe, processEmailDetection } from './unsubscribeHandler';
import { createBlockRule } from './ruleEngine';
import { getStoredSenders } from '../shared/utils';

chrome.runtime.onMessage.addListener(
  (message: MessagePayload, sender, sendResponse) => {
    (async () => {
      try {
        switch (message.type) {
          case 'EMAIL_DETECTED':
            if (message.data && 'senderEmail' in message.data) {
              await processEmailDetection(message.data as EmailData);
              sendResponse({ success: true });
            }
            break;

          case 'UNSUBSCRIBE_REQUEST':
            if (message.data && 'senderEmail' in message.data) {
              const success = await handleUnsubscribe(message.data as EmailData);
              sendResponse({ success });
            }
            break;

          case 'BLOCK_SENDER':
            if (message.data && 'senderEmail' in message.data) {
              const data = message.data as { senderEmail: string; senderName?: string };
              await createBlockRule(
                data.senderEmail,
                data.senderName || data.senderEmail
              );
              sendResponse({ success: true });
            }
            break;

          case 'GET_SENDERS':
            try {
              const senders = await getStoredSenders();
              sendResponse({ senders });
            } catch (error) {
              console.error('Error getting senders:', error);
              sendResponse({ senders: [] });
            }
            break;

          case 'GET_ANALYTICS':
            const result = await chrome.storage.sync.get('unsubscribe_killer_analytics');
            const analytics = result.unsubscribe_killer_analytics || {
              totalUnsubscribed: 0,
              totalBlocked: 0,
              totalAutoBlocked: 0,
            };
            sendResponse({ analytics });
            break;

          default:
            sendResponse({ error: 'Unknown message type' });
        }
      } catch (error) {
        console.error('Background script error:', error);
        sendResponse({ error: String(error) });
      }
    })();

    return true; // Keep the message channel open for async response
  }
);

