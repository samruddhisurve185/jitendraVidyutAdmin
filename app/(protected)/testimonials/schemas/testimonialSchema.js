import { z } from 'zod';

export const TestimonialSchema = z.object({
  name: z
    .string()
    .trim()
    .nonempty({ message: 'Name is required.' })
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(100, { message: 'Name must be less than 100 characters' }),
  rating: z
    .number()
    .int({ message: 'Rating must be a whole number' })
    .min(1, { message: 'Rating is required (1-5 stars)' })
    .max(5, { message: 'Maximum 5 stars allowed' }),
  sequence: z
    .number()
    .int({ message: 'Sequence must be a whole number' })
    .min(1, { message: 'Sequence is required.' })
    .max(999, { message: 'Sequence must be less than 1000.' }),
  status: z.string().trim().nonempty({ message: 'Status is required.' }),
  location: z.string().trim().optional(),
  category: z.enum(['general', 'service'], {
    errorMap: () => ({ message: 'Category is required.' }),
  }),
  comment: z
    .string()
    .trim()
    .nonempty({ message: 'Comment is required.' })
    .min(10, { message: 'Comment must be at least 10 characters' })
    .max(500, { message: 'Comment must be less than 500 characters' }),
  profileImage: z.any().optional().nullable(),
  imageAlt: z.string().trim().optional(),
  removeImage: z.boolean().default(false),
});
