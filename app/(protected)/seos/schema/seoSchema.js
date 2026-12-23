import { z } from 'zod';

const optionalTextMin2 = (label) =>
  z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: `${label} must be at least 2 characters`,
    });

export const SeoSchema = z.object({
  title: optionalTextMin2('Title'),
  type: z.enum(['static', 'blog', 'service']).optional().default('static'),
  fieldId: z.string().trim().optional().default(''),
  metaTitle: optionalTextMin2('Meta title'),
  metaDescription: optionalTextMin2('Meta description'),
  metaKeyword: optionalTextMin2('Meta keyword'),
  ogTitle: optionalTextMin2('OG title'),
  ogDescription: optionalTextMin2('OG description'),
  ogImage: z.string().optional().default(''),
  ogImageFile: z.any().nullable().optional().default(null),
  ogType: z.string().trim().optional().default('website'),
  ogSiteName: optionalTextMin2('OG site name'),
  twitterTitle: optionalTextMin2('Twitter title'),
  twitterDescription: optionalTextMin2('Twitter description'),
  twitterImage: z.string().optional().default(''),
  twitterImageFile: z.any().nullable().optional().default(null),
  twitterType: z.string().trim().optional().default('summary_large_image'),
  robot: z.string().trim().optional().default('index, follow'),
  articleSchema: z.string().optional().default(''),
  authorSchema: z.string().optional().default(''),
  status: z.boolean().optional().default(true),
});
