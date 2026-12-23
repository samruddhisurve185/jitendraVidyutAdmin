import { z } from 'zod';

export const GalleryCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(180, { message: 'Name must be at most 180 characters' })
    .regex(/^[^0-9]+$/, {
      message: 'Name must contain only text',
    }),
  sequence: z
    .number({ invalid_type_error: 'Sequence is required.' })
    .int({ message: 'Sequence must be a whole number (no decimals).' })
    .min(1, { message: 'Sequence must be greater than 0.' })
    .max(999, { message: 'Sequence must be less than 1000.' }),
});
