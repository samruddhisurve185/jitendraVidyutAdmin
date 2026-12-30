import { z } from 'zod';

const stripHtml = (html = '') =>
  typeof html === 'string'
    ? html
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/gi, ' ')
        .trim()
    : '';

const sequenceField = z.preprocess(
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
);

export const BlogMediaItemSchema = z.object({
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
      .min(1, { message: 'Sequence must be at least 1' }),
  ),
  removed: z.boolean().optional().default(false),
});

export const BlogFaqSchema = z.object({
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
  sequence: sequenceField,
  status: z.boolean().optional().default(true),
});

export const BlogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, { message: 'Title must be at least 2 characters' })
    .max(250, { message: 'Title must be at most 250 characters' }),
  slug: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Slug must be at least 2 characters',
    }),
  subtitle: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Subtitle must be at least 2 characters',
    }),
  blogCategory: z
    .string()
    .trim()
    .min(1, { message: 'Blog category is required' }),
  author: z.string().trim().optional().default(''),
  authorType: z.string().trim().optional().default(''),
  services: z.array(z.string()).optional().default([]),
  caseStudies: z.array(z.string()).optional().default([]),
  coverImage: z.any().nullable().optional().default(null),
  coverImageAlt: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Cover image alt must be at least 2 characters',
    }),
  removeCoverImage: z.boolean().optional().default(false),
  description1: z.string().refine((val) => stripHtml(val).length > 0, {
    message: 'Description 1 is required',
  }),
  description2: z.string().optional().default(''),
  contentLanguage: z
    .enum(['english', 'hindi', 'marathi'])
    .optional()
    .default('english'),
  keyTakeaways: z.string().optional().default(''),
  keywords: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Keywords must be at least 2 characters',
    }),
  publishDate: z.string().trim().optional().default(''),
  updateSlug: z.boolean().optional().default(false),
  status: z.boolean().optional().default(true),
  blogMedia: z.array(BlogMediaItemSchema).optional().default([]),
  faqs: z.array(BlogFaqSchema).optional().default([]),
});
