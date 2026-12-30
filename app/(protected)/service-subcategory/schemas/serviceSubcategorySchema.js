import { z } from 'zod';

export const slugifyServiceSubcategory = (value = '') =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const ServiceSubcategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(180, { message: 'Name must be at most 180 characters' })
    .regex(/^[^0-9]+$/, { message: 'Name must contain only text' }),

  slug: z
    .string()
    .trim()
    .min(1, { message: 'Slug is required' })
    .max(120, { message: 'Slug must be less than 120 characters' })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: 'Slug can only contain lowercase letters, numbers, and hyphens',
    }),

  serviceCategoryId: z
    .string()
    .trim()
    .nonempty({ message: 'Service category is required' }),

  status: z.enum(['active', 'inactive'], {
    required_error: 'Status is required',
  }),

  imageAlt: z
    .string()
    .trim()
    .max(160, { message: 'Image alt text must be 160 characters or less.' })
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),

  image: z.any().optional().nullable(),
  removeImage: z.boolean().optional().default(false),
});
