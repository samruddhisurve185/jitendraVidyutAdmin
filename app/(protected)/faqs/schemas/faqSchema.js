// schemas/faqSchema.js
import { z } from 'zod';

export const FaqSchema = z
  .object({
    question: z
      .string()
      .trim()
      .min(1, 'Question is required')
      .min(2, 'Question must be at least 2 characters'),
    answer: z
      .string()
      .trim()
      .min(1, 'Answer is required')
      .min(2, 'Answer must be at least 2 characters'),
    sequence: z.coerce
      .number({ invalid_type_error: 'Sequence must be a whole number' })
      .int('Sequence must be a whole number (no decimals)')
      .min(1, 'Sequence must be greater than 0')
      .max(999, 'Sequence must be less than 1000'),
    status: z.string().min(1, 'Status is required'),
    faqType: z.enum(['home', 'general', 'service', 'blog', 'casestudy']),
    fieldId: z.string().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (
      ['service', 'blog', 'casestudy'].includes(data.faqType) &&
      (!data.fieldId || !data.fieldId.trim())
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fieldId'],
        message:
          data.faqType === 'service'
            ? 'Please select a service'
            : data.faqType === 'blog'
              ? 'Please select a blog'
              : 'Please select a case study',
      });
    }
  });
