import { z } from 'zod';

export const PartnershipSchema = z.object({
  name: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Name must be at least 2 characters',
    })
    .refine((val) => !val || val.length <= 180, {
      message: 'Name must be at most 180 characters',
    })
    .refine((val) => !val || /^[^0-9]+$/.test(val), {
      message: 'Name must contain only text',
    }),
  type: z.enum(['partner', 'client']),
  sequence: z
    .number({ invalid_type_error: 'Sequence is required.' })
    .int({ message: 'Sequence must be a whole number (no decimals).' })
    .min(1, { message: 'Sequence must be greater than 0.' })
    .max(999, { message: 'Sequence must be less than 1000.' }),
  image: z.any().optional(),
  imageAlt: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),
  removeImage: z.boolean().optional().default(false),
});
