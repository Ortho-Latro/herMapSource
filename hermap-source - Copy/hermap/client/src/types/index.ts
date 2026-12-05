export type UserRole = 'GENERAL_USER' | 'SUPPORT_ORG' | 'ORG_STAFF' | 'ADMIN';
export type Language = 'en' | 'am' | 'om' | 'ti' | 'so';
export type AssistantLanguage = 'en' | 'am';

export const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'am', label: 'አማርኛ (Amharic)' },
  { value: 'om', label: 'Afaan Oromoo (Oromo)' },
  { value: 'ti', label: 'ትግርኛ (Tigrinya)' },
  { value: 'so', label: 'Soomaali (Somali)' },
];

export function isLanguage(value: string): value is Language {
  return LANGUAGE_OPTIONS.some((option) => option.value === value);
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  preferredLanguage: Language;
  fullName: string;
  phone?: string;
  city?: string;
  subCity?: string;
  verificationStatus?: string;
  demoReferenceCode?: string | null;
  organizationId?: string | null;
  organizationName?: string | null;
  organizationApprovalStatus?: string | null;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  nameEn: string;
  nameAm: string;
  descriptionEn: string;
  icon: string;
}

export interface ServiceLocation {
  id: string;
  name: string;
  nameAm?: string | null;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  phone: string;
  email?: string | null;
  operatingHours?: string | null;
  isVerified: boolean;
  isSampleData: boolean;
  category: ServiceCategory;
  organization?: {
    id: string;
    name: string;
    nameAm?: string | null;
    approvalStatus: string;
    serviceAvailability: string;
  } | null;
}

export interface SupportMessage {
  id: string;
  senderRole: string;
  body: string;
  createdAt: string;
}

export interface InternalCaseNote {
  id: string;
  note: string;
  authorName: string;
  createdAt: string;
}

export interface SupportRequestItem {
  id: string;
  referenceNumber: string;
  isAnonymous: boolean;
  category: string;
  incidentDate?: string | null;
  generalLocation?: string | null;
  description?: string;
  assistanceTypes: string[];
  preferredContactMethod: string;
  status: string;
  assignedOrg?: { id: string; name: string; nameAm?: string | null; phone?: string; city?: string } | null;
  assignedStaff?: { id: string; fullName: string } | null;
  consentedContact?: { label: string; contactValue: string };
  messages?: SupportMessage[];
  internalNotes?: InternalCaseNote[];
  messageCount?: number;
  noteCount?: number;
  aiTopicTag?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessCategory {
  id: string;
  slug: string;
  nameEn: string;
  nameAm: string;
}

export interface Promotion {
  id: string;
  title: string;
  titleAm?: string | null;
  description: string;
  discountText: string;
  eligibleAudienceNote: string;
  isActive: boolean;
}

export interface BusinessItem {
  id: string;
  name: string;
  nameAm?: string | null;
  description: string;
  descriptionAm?: string | null;
  location: string;
  city: string;
  phone: string;
  email?: string | null;
  website?: string | null;
  imageUrl?: string | null;
  approvalStatus: string;
  category: BusinessCategory;
  promotions: Promotion[];
  owner?: { email: string; profile?: { fullName: string } | null };
  createdAt: string;
}

export interface EducationalResource {
  id: string;
  slug: string;
  type: 'ARTICLE' | 'VIDEO';
  category: string;
  titleEn: string;
  titleAm: string;
  summaryEn: string;
  summaryAm: string;
  contentEn: string;
  contentAm: string;
  videoUrl?: string | null;
  readMinutes: number;
  isPublished: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface AIConversation {
  id: string;
  language: AssistantLanguage;
  saveHistory: boolean;
  title: string;
  updatedAt: string;
  messages: {
    id: string;
    role: 'USER' | 'ASSISTANT';
    content: string;
    isEmergencyFlagged: boolean;
    createdAt: string;
  }[];
}
