export interface QueueEvent {
  senderId: string;
  recipientId: string;
  messageText: string;
  timestamp: number;
  messageId?: string;
}

export interface AIReplyResult {
  text: string;
  confidence: number;
}

export type CaptureState =
  | "IDLE"
  | "AWAITING_NAME"
  | "AWAITING_PHONE"
  | "AWAITING_SERVICE"
  | "COMPLETE";

export interface BusinessHours {
  mon?: string;
  tue?: string;
  wed?: string;
  thu?: string;
  fri?: string;
  sat?: string;
  sun?: string;
}

export interface ServiceItem {
  name: string;
  price: string;
}

export interface OnboardingData {
  name?: string;
  instagramPageId?: string;
  accessToken?: string;
  hours?: BusinessHours;
  tone?: string;
  services?: ServiceItem[];
  faqs?: Array<{ question: string; answer: string; keywords: string[] }>;
  notifyEmails?: string[];
  notifyWhatsapp?: string;
}
