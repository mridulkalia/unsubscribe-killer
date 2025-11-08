import type { UnsubscribeRule, Analytics } from '../shared/types';
import { getStoredRules, saveRule, removeRule } from '../shared/utils';
import { STORAGE_KEYS } from '../shared/utils';

export async function createBlockRule(senderEmail: string, senderName: string): Promise<void> {
  const rule: UnsubscribeRule = {
    senderEmail,
    senderName,
    autoBlock: true,
    autoArchive: true,
    createdAt: Date.now(),
  };

  await saveRule(rule);

  // Update analytics
  const analyticsResult = await chrome.storage.sync.get(STORAGE_KEYS.ANALYTICS);
  const analytics: Analytics = analyticsResult[STORAGE_KEYS.ANALYTICS] || {
    totalUnsubscribed: 0,
    totalBlocked: 0,
    totalAutoBlocked: 0,
  };
  
  analytics.totalBlocked += 1;
  await chrome.storage.sync.set({ [STORAGE_KEYS.ANALYTICS]: analytics });
}

export async function removeBlockRule(senderEmail: string): Promise<void> {
  await removeRule(senderEmail);
}

export async function isBlocked(senderEmail: string): Promise<boolean> {
  const rules = await getStoredRules();
  return rules.some(r => r.senderEmail === senderEmail && r.autoBlock);
}

export async function getAllRules(): Promise<UnsubscribeRule[]> {
  return await getStoredRules();
}

