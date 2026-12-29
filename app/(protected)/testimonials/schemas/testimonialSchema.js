import { z } from 'zod';

export const TestimonialSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: 'Name must be at least 2 characters' })
      .max(180, { message: 'Name must be at most 180 characters' })
      .regex(/^[^0-9]+$/, {
        message: 'Name must contain only text',
      }),
    rating: z
      .number()
      .int({ message: 'Rating must be a whole number' })
      .min(1, { message: 'Rating is required (1-5 stars)' })
      .max(5, { message: 'Maximum 5 stars allowed' }),
    sequence: z
      .number({ invalid_type_error: 'Sequence is required.' })
      .int({ message: 'Sequence must be a whole number (no decimals).' })
      .min(1, { message: 'Sequence must be greater than 0.' })
      .max(999, { message: 'Sequence must be less than 1000.' }),
    status: z.string().trim().nonempty({ message: 'Status is required.' }),
    location: z
      .string()
      .trim()
      .optional()
      .refine((val) => !val || val.length >= 2, {
        message: 'Location must be at least 2 characters',
      }),
    designation: z
      .string()
      .trim()
      .optional()
      .refine((val) => !val || val.length >= 2, {
        message: 'Designation must be at least 2 characters',
      }),
    companyName: z
      .string()
      .trim()
      .optional()
      .refine((val) => !val || val.length >= 2, {
        message: 'Company name must be at least 2 characters',
      }),
    category: z.enum(['general', 'service'], {
      errorMap: () => ({ message: 'Category is required.' }),
    }),
    fieldId: z.array(z.string()).optional().default([]),
    comment: z
      .string()
      .trim()
      .nonempty({ message: 'Comment is required.' })
      .min(10, { message: 'Comment must be at least 10 characters' })
      .max(500, { message: 'Comment must be less than 500 characters' }),
    profileImage: z.any().optional().nullable(),
    imageAlt: z
      .string()
      .trim()
      .optional()
      .refine((val) => !val || val.length >= 2, {
        message: 'Image alt must be at least 2 characters',
      }),
    removeImage: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (
      data.category === 'service' &&
      (!Array.isArray(data.fieldId) || data.fieldId.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['fieldId'],
        message: 'Please select at least one service',
      });
    }
  });
