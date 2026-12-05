import { z } from 'zod';

export const SUPPORTED_LANGUAGES = ['en', 'am', 'om', 'ti', 'so'] as const;

export const INCIDENT_CATEGORIES = [
  'DOMESTIC_VIOLENCE',
  'PHYSICAL_VIOLENCE',
  'SEXUAL_HARASSMENT',
  'SEXUAL_VIOLENCE',
  'EMOTIONAL_ABUSE',
  'ONLINE_HARASSMENT',
  'ECONOMIC_ABUSE',
  'OTHER',
] as const;

export const REQUEST_STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
] as const;

export const CONTACT_METHODS = [
  'IN_APP_ONLY',
  'PHONE',
  'EMAIL',
  'NO_CONTACT_ANONYMOUS',
] as const;

export const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').max(120),
    email: z.string().email('Please provide a valid email address').max(160),
    phone: z.string().min(6, 'Please provide a valid phone number').max(30),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Z]/, 'Password must include an uppercase letter')
      .regex(/[0-9]/, 'Password must include a number'),
    confirmPassword: z.string(),
    preferredLanguage: z.enum(SUPPORTED_LANGUAGES).default('en'),
    termsAccepted: z.literal(true, {
      errorMap: () => ({ message: 'You must agree to the Terms and Privacy Policy' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Valid email is required'),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(16, 'Invalid reset token'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Z]/, 'Password must include an uppercase letter')
      .regex(/[0-9]/, 'Password must include a number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(120),
  phone: z.string().max(30).optional().nullable(),
  city: z.string().max(80).optional().nullable(),
  subCity: z.string().max(80).optional().nullable(),
  preferredLanguage: z.enum(SUPPORTED_LANGUAGES),
});

export const faydaDemoVerifySchema = z.object({
  demoCode: z
    .string()
    .regex(/^FAYDA-DEMO-[A-Z0-9-]{3,20}$/, 'Use a valid synthetic test code (e.g. FAYDA-DEMO-USER-01). Never enter a real National ID.'),
});

export const createSupportRequestSchema = z.object({
  category: z.enum(INCIDENT_CATEGORIES),
  incidentDate: z.string().optional().nullable(),
  generalLocation: z.string().max(120).optional().nullable(),
  description: z.string().min(15, 'Please provide enough detail (at least 15 characters) so support teams can assist').max(4000),
  assistanceTypes: z.array(z.string().min(2).max(40)).min(1, 'Select at least one type of assistance'),
  preferredContactMethod: z.enum(CONTACT_METHODS),
  isAnonymous: z.boolean().default(false),
  consentConfirmed: z.literal(true, {
    errorMap: () => ({ message: 'Consent and privacy confirmation is required' }),
  }),
});

export const supportMessageSchema = z.object({
  body: z.string().min(1, 'Message cannot be empty').max(2000),
});

export const internalCaseNoteSchema = z.object({
  note: z.string().min(2, 'Note cannot be empty').max(2000),
});

export const updateRequestStatusSchema = z.object({
  status: z.enum(REQUEST_STATUSES),
});

export const assignRequestSchema = z.object({
  organizationId: z.string().min(1),
  notes: z.string().max(500).optional(),
});

export const assignStaffSchema = z.object({
  staffUserId: z.string().min(1),
});

export const aiChatSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1, 'Please enter a message').max(2000),
  language: z.enum(['en', 'am']).default('en'),
  saveHistory: z.boolean().default(true),
});

export const createBusinessSchema = z.object({
  categorySlug: z.string().min(1),
  name: z.string().min(2).max(120),
  nameAm: z.string().max(120).optional().nullable(),
  description: z.string().min(15).max(1500),
  descriptionAm: z.string().max(1500).optional().nullable(),
  location: z.string().min(2).max(160),
  city: z.string().min(2).max(80),
  phone: z.string().min(6).max(30),
  email: z.string().email().optional().nullable().or(z.literal('')),
  website: z.string().url().optional().nullable().or(z.literal('')),
  imageUrl: z.string().url().optional().nullable().or(z.literal('')),
  promotionTitle: z.string().max(120).optional().nullable(),
  promotionDiscount: z.string().max(60).optional().nullable(),
  promotionDescription: z.string().max(500).optional().nullable(),
});

export const educationalResourceSchema = z.object({
  type: z.enum(['ARTICLE', 'VIDEO']),
  category: z.enum([
    'WOMENS_RIGHTS',
    'CONSENT',
    'GBV_PREVENTION',
    'DIGITAL_SAFETY',
    'PERSONAL_SAFETY',
    'FAQ',
  ]),
  titleEn: z.string().min(4).max(200),
  titleAm: z.string().min(2).max(200),
  summaryEn: z.string().min(10).max(500),
  summaryAm: z.string().min(4).max(500),
  contentEn: z.string().min(20).max(8000),
  contentAm: z.string().min(10).max(8000),
  videoUrl: z.string().url().optional().nullable().or(z.literal('')),
  readMinutes: z.number().int().min(1).max(60).default(4),
  isPublished: z.boolean().default(true),
});

export const contactSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(3, 'Subject must be at least 3 characters').max(150),
  message: z.string().min(10, 'Message must be at least 10 characters').max(3000),
});
