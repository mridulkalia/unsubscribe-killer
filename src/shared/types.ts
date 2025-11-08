export interface SenderInfo {
  name: string;
  email: string;
  unsubscribeUrl?: string;
  detectedAt: number;
  emailCount: number;
  lastEmailDate: number;
}

export interface UnsubscribeRule {
  senderEmail: string;
  senderName: string;
  autoBlock: boolean;
  autoArchive: boolean;
  createdAt: number;
}

export interface EmailData {
  senderName: string;
  senderEmail: string;
  unsubscribeUrl?: string;
  messageId?: string;
}

export interface Analytics {
  totalUnsubscribed: number;
  totalBlocked: number;
  totalAutoBlocked: number;
}

export interface MessagePayload {
  type: 'EMAIL_DETECTED' | 'UNSUBSCRIBE_REQUEST' | 'BLOCK_SENDER' | 'GET_SENDERS' | 'GET_ANALYTICS';
  data?: EmailData | { senderEmail: string } | { senderEmails: string[] };
}

