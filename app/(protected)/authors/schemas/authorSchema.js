import { z } from 'zod';
import { stripHtml } from '../../hyplapcomp/components/SummernoteEditor';

export const AuthorSchema = z.object({
  salutation: z.string().trim().optional(),
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(60, { message: 'Name must be less than 60 characters' }),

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
  designation: z.string().trim().optional(),
  image: z.any().optional().nullable(),
  imageAlt: z.string().trim().optional().nullable(),
  removeImage: z.boolean().optional().default(false),
});
