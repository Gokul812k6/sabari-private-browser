import { z } from 'zod';
import { BOOKING_STAGES, CHECKLIST_KEYS, LANGUAGES } from './index';

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), 'Invalid date');

export const MAX_PILGRIMS = 20;
const pilgrimCount = z.number().int().min(1).max(MAX_PILGRIMS);

export const navigateSchema = z.string().min(1).max(2048);
export const zoomSchema = z.number().min(0.5).max(3);
export const externalTargetSchema = z.enum(['default', 'edge']);
export const idSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
export const recentLimitSchema = z.number().int().min(1).max(500).optional();

export const viewportSchema = z.object({
  visible: z.boolean(),
  x: z.number().int().min(0).max(20000),
  y: z.number().int().min(0).max(20000),
  width: z.number().int().min(0).max(20000),
  height: z.number().int().min(0).max(20000),
});

export const preferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  language: z.enum(LANGUAGES),
  simpleMode: z.boolean(),
  voice: z.boolean(),
  textScale: z.number().min(0.9).max(1.6),
  zoom: zoomSchema,
  panelOpen: z.boolean(),
  notifications: z.boolean(),
  onboarded: z.boolean(),
});
export const preferencesPatchSchema = preferencesSchema.partial().strict();

export const checklistSchema = z.object(
  Object.fromEntries(CHECKLIST_KEYS.map((key) => [key, z.boolean()])) as Record<
    (typeof CHECKLIST_KEYS)[number],
    z.ZodBoolean
  >,
);

export const confirmationRecordSchema = z.object({
  id: idSchema,
  reference: z.string(),
  darshanDate: isoDate,
  pilgrims: pilgrimCount,
  note: z.string().max(500),
  savedAt: z.number(),
});

export const bookingDataSchema = z.object({
  stage: z.enum(BOOKING_STAGES),
  stageUpdatedAt: z.number(),
  preferredDates: z.array(isoDate).max(10),
  alternativeDates: z.array(isoDate).max(10),
  pilgrims: pilgrimCount,
  checklist: checklistSchema,
  confirmations: z.array(confirmationRecordSchema).max(100),
});

export const bookingPatchSchema = z
  .object({
    stage: z.enum(BOOKING_STAGES).optional(),
    pilgrims: pilgrimCount.optional(),
    checklist: checklistSchema.partial().optional(),
  })
  .strict();

export const preferredDatesSchema = z
  .object({
    preferred: z.array(isoDate).max(10),
    alternative: z.array(isoDate).max(10),
  })
  .strict();

export const BOOKING_REFERENCE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\-/]{4,39}$/;

export const confirmationInputSchema = z
  .object({
    reference: z.string().trim().regex(BOOKING_REFERENCE_PATTERN, 'Booking reference looks incorrect'),
    darshanDate: isoDate,
    pilgrims: pilgrimCount,
    note: z.string().trim().max(500),
    officialSeen: z.literal(true, 'Confirm that you saw the official confirmation page'),
  })
  .strict();

export const reminderSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(120),
  at: z.number().int(),
  fired: z.boolean(),
});

export const reminderInputSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    at: z.number().int(),
  })
  .strict();
