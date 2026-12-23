import { z } from 'zod';
import { stripHtml } from '../../hyplapcomp/components/SummernoteEditor';

export const AuthorSchema = z.object({
  salutation: z.string().trim().optional(),
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(180, { message: 'Name must be at most 180 characters' })
    .regex(/^[^0-9]+$/, { message: 'Name must contain only text' }),

  bio: z.preprocess(
    (val) => {
      if (typeof val !== 'string') return undefined;

      const text = stripHtml(val).trim();

      return text === '' ? undefined : val;
    },
    z
      .string()
      .refine(
        (val) => {
          const text = stripHtml(val).replace(/\s+/g, '');
          return text.length >= 10;
        },
        { message: 'Bio must be at least 10 characters' },
      )
      .optional(),
  ),
  designation: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || val.length >= 2, {
      message: 'Designation must be at least 2 characters',
    }),
  image: z.any().optional().nullable(),
  imageAlt: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),
  removeImage: z.boolean().optional().default(false),
});
