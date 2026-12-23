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

export const CaseStudySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(180, { message: 'Name must be at most 180 characters' })
    .regex(/^[^0-9]+$/, {
      message: 'Name must contain only text',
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
      const seenSequences = new Map();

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

        if (row.sequence !== undefined && row.sequence !== null) {
          if (seenSequences.has(row.sequence)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Duplicate sequence numbers are not allowed',
              path: [index, 'sequence'],
            });
          } else {
            seenSequences.set(row.sequence, index);
          }
        }
      });
    }),
});
