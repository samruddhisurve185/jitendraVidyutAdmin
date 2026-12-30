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

export const SEO_SCHEMA_OPTIONS = [
  { _id: 'organizationSchema', label: 'Organization', placeholder: 'Paste Organization JSON-LD schema...' },
  { _id: 'websiteSchema', label: 'Website', placeholder: 'Paste Website JSON-LD schema...' },
  { _id: 'articleSchema', label: 'Article', placeholder: 'Paste Article JSON-LD schema...' },
  { _id: 'authorSchema', label: 'Author', placeholder: 'Paste Author JSON-LD schema...' },
  { _id: 'serviceSchema', label: 'Service', placeholder: 'Paste Service JSON-LD schema...' },
  { _id: 'productSchema', label: 'Product', placeholder: 'Paste Product JSON-LD schema...' },
  { _id: 'localBusinessSchema', label: 'Local Business', placeholder: 'Paste Local Business JSON-LD schema...' },
  { _id: 'breadcrumbListSchema', label: 'Breadcrumb List', placeholder: 'Paste Breadcrumb List JSON-LD schema...' },
  { _id: 'faqPageSchema', label: 'FAQ Page', placeholder: 'Paste FAQ Page JSON-LD schema...' },
  { _id: 'eventSchema', label: 'Event', placeholder: 'Paste Event JSON-LD schema...' },
  { _id: 'jobPostingSchema', label: 'Job Posting', placeholder: 'Paste Job Posting JSON-LD schema...' },
  { _id: 'reviewSchema', label: 'Review', placeholder: 'Paste Review JSON-LD schema...' },
];

const requiredTextMin2 = (label) =>
  z
    .string()
    .trim()
    .min(1, { message: `${label} is required` })
    .min(2, { message: `${label} must be at least 2 characters` });

export const SeoSchema = z.object({
  title: requiredTextMin2('Title'),
  type: z.enum(['static', 'blog', 'service', 'casestudy', 'team'], {
    errorMap: () => ({ message: 'Type is required' }),
  }),
  fieldId: z.string().trim().min(1, { message: 'Target item is required' }),
  slug: optionalTextMin2('URL slug'),
  metaTitle: requiredTextMin2('Meta title'),
  metaDescription: requiredTextMin2('Meta description'),
  metaKeyword: optionalTextMin2('Meta keywords'),
  primaryKeyword: optionalTextMin2('Primary keyword'),
  secondaryKeywords: optionalTextMin2('Secondary keywords'),
  canonicalUrl: optionalTextMin2('Canonical URL'),
  sitemapInclusion: z.boolean().optional().default(true),
  pageLanguage: z.enum(['en', 'hi', 'mr']).optional().default('en'),
  ogTitle: requiredTextMin2('OG title'),
  ogDescription: requiredTextMin2('OG description'),
  ogImage: z.string().optional().default(''),
  ogImageFile: z.any().nullable().optional().default(null),
  ogImageAlt: optionalTextMin2('OG image alt'),
  ogImageWidth: z.string().trim().optional().default(''),
  ogImageHeight: z.string().trim().optional().default(''),
  ogImageType: z.string().trim().optional().default(''),
  ogType: requiredTextMin2('OG type'),
  ogUrl: optionalTextMin2('OG URL'),
  ogSiteName: optionalTextMin2('OG site name'),
  twitterTitle: requiredTextMin2('Twitter title'),
  twitterDescription: requiredTextMin2('Twitter description'),
  twitterImage: z.string().optional().default(''),
  twitterImageFile: z.any().nullable().optional().default(null),
  twitterImageAlt: optionalTextMin2('Twitter image alt'),
  twitterSiteHandle: optionalTextMin2('Twitter site handle'),
  twitterType: requiredTextMin2('Twitter card type'),
  robot: z.string().trim().optional().default('index, follow'),
  selectedSchemas: z.array(z.string()).optional().default([]),
  organizationSchema: z.string().optional().default(''),
  websiteSchema: z.string().optional().default(''),
  articleSchema: z.string().optional().default(''),
  authorSchema: z.string().optional().default(''),
  serviceSchema: z.string().optional().default(''),
  productSchema: z.string().optional().default(''),
  localBusinessSchema: z.string().optional().default(''),
  breadcrumbListSchema: z.string().optional().default(''),
  faqPageSchema: z.string().optional().default(''),
  eventSchema: z.string().optional().default(''),
  jobPostingSchema: z.string().optional().default(''),
  reviewSchema: z.string().optional().default(''),
  status: z.boolean().optional().default(true),
});
