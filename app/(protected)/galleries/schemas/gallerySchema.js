import { z } from 'zod';

const GalleryImageItemSchema = z.object({
  isExisting: z.boolean(),
  id: z.string().nullable(),
  image: z.string().nullable(),
  imageAlt: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Image alt must be at least 2 characters',
    }),
  altEdited: z.boolean().optional().default(false),
  file: z.any().nullable(),
  removed: z.boolean().optional().default(false),
});

export const MAX_GALLERY_IMAGES = 15;

export const GallerySchema = z.object({
  galleryCategoryId: z
    .string()
    .trim()
    .nonempty({ message: 'Gallery category is required.' }),
  images: z
    .array(GalleryImageItemSchema)
    .superRefine((rows, ctx) => {
      const activeRows = rows.filter((row) => !row.removed);
      if (activeRows.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please select at least one image.',
        });
        return;
      }

      if (activeRows.length > MAX_GALLERY_IMAGES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Maximum ${MAX_GALLERY_IMAGES} images are allowed at a time.`,
        });
        return;
      }

      const hasInvalidRow = activeRows.some(
        (row) => !row.file && !(row.isExisting && row.image),
      );
      if (hasInvalidRow) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Every item must have a valid image.',
        });
      }
    }),
});
