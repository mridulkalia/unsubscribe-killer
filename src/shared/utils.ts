import type { SenderInfo, UnsubscribeRule } from './types';

export const STORAGE_KEYS = {
  SENDERS: 'unsubscribe_killer_senders',
  RULES: 'unsubscribe_killer_rules',
  ANALYTICS: 'unsubscribe_killer_analytics',
} as const;

export async function getStoredSenders(): Promise<SenderInfo[]> {
  const result = await chrome.storage.sync.get(STORAGE_KEYS.SENDERS);
  return result[STORAGE_KEYS.SENDERS] || [];
}

export async function saveSender(sender: SenderInfo): Promise<void> {
  const senders = await getStoredSenders();
  const existingIndex = senders.findIndex(s => s.email === sender.email);
  
  if (existingIndex >= 0) {
    senders[existingIndex] = {
      ...senders[existingIndex],
      emailCount: senders[existingIndex].emailCount + 1,
      lastEmailDate: Date.now(),
      unsubscribeUrl: sender.unsubscribeUrl || senders[existingIndex].unsubscribeUrl,
    };
  } else {
    senders.push(sender);
  }
  
  await chrome.storage.sync.set({ [STORAGE_KEYS.SENDERS]: senders });
}

export async function removeSender(email: string): Promise<void> {
  const senders = await getStoredSenders();
  const filtered = senders.filter(s => s.email !== email);
  await chrome.storage.sync.set({ [STORAGE_KEYS.SENDERS]: filtered });
}

export async function getStoredRules(): Promise<UnsubscribeRule[]> {
  const result = await chrome.storage.sync.get(STORAGE_KEYS.RULES);
  return result[STORAGE_KEYS.RULES] || [];
}

export async function saveRule(rule: UnsubscribeRule): Promise<void> {
  const rules = await getStoredRules();
  const existingIndex = rules.findIndex(r => r.senderEmail === rule.senderEmail);
  
  if (existingIndex >= 0) {
    rules[existingIndex] = rule;
  } else {
    rules.push(rule);
  }
  
  await chrome.storage.sync.set({ [STORAGE_KEYS.RULES]: rules });
}

export async function removeRule(email: string): Promise<void> {
  const rules = await getStoredRules();
  const filtered = rules.filter(r => r.senderEmail !== email);
  await chrome.storage.sync.set({ [STORAGE_KEYS.RULES]: filtered });
}

export function calculateFrequency(sender: SenderInfo): string {
  const daysSinceFirst = (Date.now() - sender.detectedAt) / (1000 * 60 * 60 * 24);
  if (daysSinceFirst < 1) return 'New';
  
  const emailsPerDay = sender.emailCount / daysSinceFirst;
  const emailsPerWeek = emailsPerDay * 7;
  const emailsPerMonth = emailsPerDay * 30;
  
  if (emailsPerWeek < 1) return '<1/week';
  if (emailsPerWeek < 2) return '~1/week';
  if (emailsPerWeek < 7) return `${Math.round(emailsPerWeek)}/week`;
  if (emailsPerMonth < 30) return `${Math.round(emailsPerMonth)}/month`;
  return `${Math.round(emailsPerDay)}/day`;
}

