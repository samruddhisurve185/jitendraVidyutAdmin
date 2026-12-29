import { z } from 'zod';

const stripHtml = (html = '') =>
  typeof html === 'string'
    ? html
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/gi, ' ')
        .trim()
    : '';

const CaseStudyMediaItemSchema = z.object({
  isExisting: z.boolean().optional().default(false),
  id: z.string().nullable().optional().default(null),
  mediaType: z.enum(['image', 'video'], {
    required_error: 'Media type is required',
  }),
  filePath: z.string().nullable().optional().default(''),
  file: z.any().nullable().optional().default(null),
  imageAlt: z
    .string()
    .trim()
    .max(160, { message: 'Image alt text must be 160 characters or less.' })
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),
  altEdited: z.boolean().optional().default(false),
  sequence: z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return undefined;
      return Number(val);
    },
    z
      .number({
        required_error: 'Sequence is required',
        invalid_type_error: 'Sequence must be a number',
      })
      .int({ message: 'Sequence must be a whole number' })
      .min(1, { message: 'Sequence must be at least 1' })
      .max(1000, { message: 'Sequence cannot be greater than 1000' }),
  ),
  removed: z.boolean().optional().default(false),
});

export const CaseStudyFaqSchema = z.object({
  _id: z.string().optional(),
  question: z
    .string()
    .trim()
    .min(1, { message: 'Question is required' })
    .min(2, { message: 'Question must be at least 2 characters' }),
  answer: z
    .string()
    .trim()
    .min(1, { message: 'Answer is required' })
    .min(2, { message: 'Answer must be at least 2 characters' }),
  sequence: z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return undefined;
      return Number(val);
    },
    z
      .number({
        required_error: 'Sequence is required',
        invalid_type_error: 'Sequence must be a number',
      })
      .int({ message: 'Sequence must be a whole number' })
      .min(1, { message: 'Sequence must be greater than 0' }),
  ),
  status: z.boolean().optional().default(true),
});

export const CaseStudySchema = z.object({
  caseStudyCategory: z.string().trim().optional().default(''),
  services: z.array(z.string()).optional().default([]),
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(180, { message: 'Name must be at most 180 characters' })
    .regex(/^[^0-9]+$/, {
      message: 'Name must contain only text',
    }),

  subtitle: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Subtitle must be at least 2 characters',
    }),

  image: z.any().optional().nullable(),
  removeImage: z.boolean().optional().default(false),

  imageAlt: z
    .string()
    .trim()
    .max(160, { message: 'Image alt text must be 160 characters or less.' })
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),

  tags: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Tags must be at least 2 characters',
    }),

  description1: z
    .string()
    .refine((val) => stripHtml(val).length > 0, {
      message: 'Description 1 is required',
    }),

  description2: z.string().optional().default(''),

  date: z.string().trim().optional().default(''),

  status: z.enum(['active', 'inactive'], {
    required_error: 'Status is required',
  }),

  caseStudyMedia: z
    .array(CaseStudyMediaItemSchema)
    .optional()
    .default([])
    .superRefine((rows, ctx) => {
      rows.forEach((row, index) => {
        if (row.removed) return;

        const hasFile =
          (typeof File !== 'undefined' && row.file instanceof File) ||
          (row.isExisting && Boolean(row.filePath));

        if (!hasFile) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              row.mediaType === 'video'
                ? 'Video file is required'
                : 'Image file is required',
            path: [index, 'file'],
          });
        }
      });
    }),

  faqs: z.array(CaseStudyFaqSchema).optional().default([]),
});
