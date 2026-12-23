import { z } from 'zod';

export const COMPANY_DOCUMENT_TYPES = [
  { value: 'awards', label: 'Awards' },
  { value: 'certification', label: 'Certification' },
  { value: 'media features', label: 'Media Features' },
  { value: 'document', label: 'Document' },
];

const DocumentFileRowSchema = z.object({
  isExisting: z.boolean(),
  id: z.string().nullable(),
  fileName: z.string().nullable(),
  file: z.any().nullable(),
  removeFile: z.boolean(),
  removed: z.boolean(),
  image: z.string().nullable(),
  imageAlt: z
    .string()
    .trim()
    .nullable()
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),
  altEdited: z.boolean().optional().default(false),
  imageFile: z.any().nullable(),
  removeImage: z.boolean(),
});

export const DocumentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(180, { message: 'Name must be at most 180 characters' })
    .regex(/^[^0-9]+$/, {
      message: 'Name must contain only text',
    }),
  type: z.enum(['awards', 'certification', 'media features', 'document'], {
    errorMap: () => ({ message: 'Type is required' }),
  }),
  sequence: z
    .number({ invalid_type_error: 'Sequence is required.' })
    .int({ message: 'Sequence must be a whole number (no decimals).' })
    .min(1, { message: 'Sequence must be greater than 0.' })
    .max(999, { message: 'Sequence must be less than 1000.' }),
  date: z.string().trim().optional().default(''),
  description: z
    .string()
    .trim()
    .max(1000, { message: 'Description must be less than 1000 characters' })
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Description must be at least 2 characters',
    }),
  documentFiles: z
    .array(DocumentFileRowSchema)
    .superRefine((rows, ctx) => {
      const activeRows = rows.filter((row) => !row.removed);

      if (activeRows.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'At least one file or cover image row is required.',
        });
        return;
      }

      const hasInvalidRow = activeRows.some((row) => {
        const hasFile =
          Boolean(row.file) ||
          (row.isExisting && !row.removeFile && Boolean(row.fileName));
        const hasImage =
          Boolean(row.imageFile) ||
          (row.isExisting && !row.removeImage && Boolean(row.image));
        return !hasFile && !hasImage;
      });

      if (hasInvalidRow) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            'Each row must have at least a document file or a cover image.',
        });
      }
    }),
});
