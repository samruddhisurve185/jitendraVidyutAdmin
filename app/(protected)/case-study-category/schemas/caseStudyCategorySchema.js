import { z } from 'zod';

export const CaseStudyCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(180, { message: 'Name must be at most 180 characters' })
    .regex(/^[^0-9]+$/, { message: 'Name must contain only text' }),

  sequence: z
    .string()
    .trim()
    .regex(
      /^[1-9]\d*$/,
      'Sequence must be a whole number greater than 0 (no decimals).',
    )
    .transform(Number)
    .refine(Number.isSafeInteger, 'Sequence is too large.'),

  status: z.enum(['active', 'inactive'], {
    required_error: 'Status is required',
  }),

  imageAlt: z
    .string()
    .trim()
    .max(160, { message: 'Image alt text must be 160 characters or less.' })
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),

  image: z.any().optional().nullable(),
  removeImage: z.boolean().optional().default(false),
});
