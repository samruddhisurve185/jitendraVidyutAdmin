import { z } from 'zod';
import { stripHtml } from '../../hyplapcomp/components/SummernoteEditor';

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .default('')
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Please enter a valid URL starting with http:// or https://' },
  );

export const TeamMemberSchema = z.object({
  salutation: z.string().trim().optional().default(''),
  name: z
    .string()
    .trim()
    .nonempty({ message: 'Name is required' })
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(60, { message: 'Name must be less than 60 characters' }),
  email: z
    .string()
    .trim()
    .nonempty({ message: 'Email is required' })
    .email({ message: 'Please enter a valid email address' }),
  phone: z
    .string()
    .trim()
    .nonempty({ message: 'Phone is required' })
    .regex(/^\+?[0-9\s-]{7,15}$/, {
      message: 'Please enter a valid phone number',
    }),
  designation: z
    .string()
    .trim()
    .nonempty({ message: 'Designation is required' })
    .min(2, { message: 'Designation must be at least 2 characters' })
    .max(100, { message: 'Designation must be less than 100 characters' }),
  department: z.string().trim().optional().default(''),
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
  linkedinLink: optionalUrlSchema,
  othersocialMediaLink1: optionalUrlSchema,
  othersocialMediaLink2: optionalUrlSchema,
  sequence: z
    .number({ invalid_type_error: 'Sequence is required.' })
    .int({ message: 'Sequence must be a whole number.' })
    .min(1, { message: 'Sequence is required.' })
    .max(999, { message: 'Sequence must be less than 1000.' }),
  image: z.any().optional().nullable(),
  imageAlt: z.string().trim().optional().default(''),
  removeImage: z.boolean().optional().default(false),
});
