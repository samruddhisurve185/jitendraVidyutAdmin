// schemas/faqSchema.js
import { z } from 'zod';

export const FaqSchema = z.object({
  question: z.string().min(1, 'Question is required'),
  answer: z.string().min(1, 'Answer is required'),
  sequence: z.coerce
    .number()
    .min(1, 'Sequence must be greater than 0')
    .max(999, 'Sequence must be less than 1000'),
  status: z.string().min(1, 'Status is required'),
  faqType: z.enum(['home', 'general', 'service', 'blog']),
});
