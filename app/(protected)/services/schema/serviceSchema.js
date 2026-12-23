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

export const ServiceSectionContentSchema = z.object({
  _id: z.string().optional(),
  title: z
    .string()
    .trim()
    .min(1, { message: 'Title is required' })
    .min(2, { message: 'Title must be at least 2 characters' }),
  subtitle: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Subtitle must be at least 2 characters',
    }),
  description: z.string().trim().optional().default(''),
  image: z.string().optional().default(''),
  imageFile: z.any().nullable().optional().default(null),
  previewUrl: z.string().optional().default(''),
  imageAlt: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),
  removeImage: z.boolean().optional().default(false),
  sequence: sequenceField,
  status: z.boolean().optional().default(true),
});

export const ServiceSectionSchema = z.object({
  _id: z.string().optional(),
  title: z
    .string()
    .trim()
    .min(1, { message: 'Section title is required' })
    .min(2, { message: 'Section title must be at least 2 characters' }),
  subtitle: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Subtitle must be at least 2 characters',
    }),
  description: z.string().trim().optional().default(''),
  image: z.string().optional().default(''),
  imageFile: z.any().nullable().optional().default(null),
  previewUrl: z.string().optional().default(''),
  imageAlt: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),
  removeImage: z.boolean().optional().default(false),
  sequence: sequenceField,
  status: z.boolean().optional().default(true),
  contents: z.array(ServiceSectionContentSchema).optional().default([]),
});

export const ServiceFaqSchema = z.object({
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

export const ServiceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, { message: 'Title must be at least 2 characters' })
    .max(180, { message: 'Title must be at most 180 characters' })
    .regex(/^[^0-9]+$/, {
      message: 'Title must contain only text',
    }),
  subtitle: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Subtitle must be at least 2 characters',
    }),
  serviceCategoryId: z
    .string()
    .trim()
    .min(1, { message: 'Service category is required' }),
  serviceSubcategoryId: z.string().trim().optional().default(''),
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
  serviceSectionCount: z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return 0;
      return Number(val);
    },
    z
      .number({ invalid_type_error: 'Section count must be a number' })
      .int({ message: 'Section count must be a whole number' })
      .min(0, { message: 'Section count cannot be negative' })
      .max(20, { message: 'Maximum 20 sections allowed' }),
  ),
  status: z.boolean().optional().default(true),
  sections: z.array(ServiceSectionSchema).optional().default([]),
  faqs: z.array(ServiceFaqSchema).optional().default([]),
});
