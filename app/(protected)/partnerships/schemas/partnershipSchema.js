import { z } from 'zod';

export const PartnershipSchema = z.object({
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
  type: z.enum(['partner', 'client']),
  sequence: z
    .number()
    .min(1, { message: 'Sequence is required.' })
    .max(999, { message: 'Sequence must be less than 1000.' }),
  image: z.any().optional(),
  imageAlt: z.string().optional(),
  removeImage: z.boolean().optional().default(false),
});
