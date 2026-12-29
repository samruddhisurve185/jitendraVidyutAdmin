import { z } from 'zod';
import { stripHtml } from '../../hyplapcomp/components/SummernoteEditor';

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .default('')
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Please enter a valid URL starting with http:// or https://' },
  );

const normalizeLink = (val = '') =>
  String(val).trim().toLowerCase().replace(/\/+$/, '');

export const TeamMemberSchema = z
  .object({
    salutation: z.string().trim().optional().default(''),
    name: z
      .string()
      .trim()
      .min(2, { message: 'Name must be at least 2 characters' })
      .max(180, { message: 'Name must be at most 180 characters' })
      .regex(/^[^0-9]+$/, {
        message: 'Name must contain only text',
      }),
    email: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine((val) => !val || z.string().email().safeParse(val).success, {
        message: 'Please enter a valid email address',
      }),
    phone: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine((val) => !val || /^\+?[0-9\s-]{7,15}$/.test(val), {
        message: 'Please enter a valid phone number',
      }),
    designation: z
      .string()
      .trim()
      .nonempty({ message: 'Designation is required' })
      .min(2, { message: 'Designation must be at least 2 characters' })
      .max(100, { message: 'Designation must be less than 100 characters' }),
    department: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine((val) => !val || val.length >= 2, {
        message: 'Department must be at least 2 characters',
      }),
    enrollNumber: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine((val) => !val || val.length >= 2, {
        message: 'Enroll number must be at least 2 characters',
      }),
    customField: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine((val) => !val || val.length >= 2, {
        message: 'Custom field must be at least 2 characters',
      }),
    services: z.array(z.string()).optional().default([]),
    bio: z.preprocess(
      (val) => {
        if (typeof val !== 'string') return undefined;
        const text = stripHtml(val).trim();
        return text === '' ? undefined : val;
      },
      z
        .string()
        .refine(
          (val) => {
            const text = stripHtml(val).replace(/\s+/g, '');
            return text.length >= 10;
          },
          { message: 'Bio must be at least 10 characters' },
        )
        .optional(),
    ),
    linkedinLink: optionalUrlSchema,
    othersocialMediaLink1: optionalUrlSchema,
    othersocialMediaLink2: optionalUrlSchema,
    sequence: z
      .number({ invalid_type_error: 'Sequence is required.' })
      .int({ message: 'Sequence must be a whole number (no decimals).' })
      .min(1, { message: 'Sequence must be greater than 0.' })
      .max(999, { message: 'Sequence must be less than 1000.' }),
    image: z.any().optional().nullable(),
    imageAlt: z
      .string()
      .trim()
      .optional()
      .default('')
      .refine((val) => !val || val.length >= 2, {
        message: 'Image alt must be at least 2 characters',
      }),
    removeImage: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    const entries = [
      { field: 'linkedinLink', label: 'LinkedIn Link', value: normalizeLink(data.linkedinLink) },
      { field: 'othersocialMediaLink1', label: 'Social Link 1', value: normalizeLink(data.othersocialMediaLink1) },
      { field: 'othersocialMediaLink2', label: 'Social Link 2', value: normalizeLink(data.othersocialMediaLink2) },
    ];

    const seen = new Map();
    for (const entry of entries) {
      if (!entry.value) continue;
      if (seen.has(entry.value)) {
        const firstLabel = seen.get(entry.value);
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [entry.field],
          message: `Duplicate link: must be different from ${firstLabel}`,
        });
      } else {
        seen.set(entry.value, entry.label);
      }
    }
  });
