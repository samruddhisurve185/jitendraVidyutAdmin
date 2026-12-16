import { z } from 'zod';

export const ServiceCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: 'Name is required' })
    .max(100, { message: 'Name must be less than 100 characters' }),

  sequence: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Sequence must be a non-negative integer.')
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
    .default(''),

  image: z.any().optional().nullable(),
  removeImage: z.boolean().optional().default(false),
});
