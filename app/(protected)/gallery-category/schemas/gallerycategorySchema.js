import { z } from 'zod';

export const GalleryCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .nonempty({ message: 'Name is required' })
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(50, { message: 'Name must be less than 50 characters' })
    .regex(/^[A-Za-z0-9&.\-/',\s]+$/, {
      message:
        'Name must contain only letters, numbers, and certain special characters.',
    }),
  sequence: z
    .number()
    .min(1, { message: 'Sequence must be greater than 0.' })
    .max(999, { message: 'Sequence must be less than 1000.' }),
});
