import { z } from 'zod';

const hexColor = (label) =>
  z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, `${label} must be a hex code like #ffffff`);

export const BrandingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(180, { message: 'Name must be at most 180 characters' })
    .regex(/^[^0-9]+$/, {
      message: 'Name must contain only text',
    }),

  sidebarBgColor: hexColor('Background color'),
  sidebarTextColor: hexColor('Text color'),

  status: z.enum(['active', 'inactive']),

  // File objects (new picks) + "remove saved image" flags
  loginLogo: z.any().optional().nullable(),
  loginBgImage: z.any().optional().nullable(),
  sidebarLogo: z.any().optional().nullable(),
  smallSidebarLogo: z.any().optional().nullable(),
  favicon: z.any().optional().nullable(),
  removeLoginLogo: z.boolean().optional().default(false),
  removeLoginBgImage: z.boolean().optional().default(false),
  removeSidebarLogo: z.boolean().optional().default(false),
  removeSmallSidebarLogo: z.boolean().optional().default(false),
  removeFavicon: z.boolean().optional().default(false),
  googleAnalytics4: z.string().trim().optional().default(''),
  metaPixel: z.string().trim().optional().default(''),
  googleTagManager: z.string().trim().optional().default(''),
});
