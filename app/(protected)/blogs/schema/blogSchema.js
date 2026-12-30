import { z } from 'zod';

export const BlogAddSchema = z.object({
  coverImage: z.any().optional(),
  bannerImage: z.any().optional(),
  title: z
    .string()
    .min(1, 'Title is required')
    .refine(
      (val) => val === '' || (val.length >= 2 && val.length <= 100),
      'Title must be between 2 and 100 characters',
    ),
  subtitle: z
    .string()
    .min(1, 'Subtitle is required')
    .refine(
      (val) => val === '' || val.length >= 2,
      'Subtitle must be at least 2 characters',
    ),
  tags: z
    .array(z.string().optional())
    .transform((val) => val.filter((tag) => tag)),
  blogCategory: z.string().min(1, 'Select Blog Category is required'),
  author: z.string().min(1, 'Author Name is required'),
  status: z.boolean(),
  description1: z
    .string()
    .min(1, 'Description is required')
    .refine(
      (val) => val === '' || (val.length >= 10 && val.length <= 500),
      'Description must be between 10 and 500 characters',
    ),
  description2: z
    .string()
    .optional()
    .refine(
      (val) => val === '' || (val.length >= 10 && val.length <= 500),
      'Description must be between 10 and 500 characters',
    ),
  blogMedia: z
    .array(
      z
        .object({
          type: z.enum(['image', 'video'], {
            required_error: 'Type is required',
          }),
          image: z
            .union([z.instanceof(File), z.instanceof(FileList)])
            .optional()
            .nullable()
            .transform((val) => {
              if (!val) return null;
              if (val instanceof FileList) return val.length > 0 ? val[0] : null;
              return val;
            }),
          sequence: z
            .number({ invalid_type_error: 'Sequence must be a number' })
            .min(1, 'Sequence must be at least 1')
            .max(1000, 'Sequence cannot be greater than 1000')
            .optional()
            .nullable()
            .transform((val) => (val === null || isNaN(val) ? undefined : val)),
          videoUrl: z.string().optional(),
        })
        .superRefine((data, ctx) => {
          // Validate image for image type
          if (data.type === 'image') {
            if (!data.image) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Image is required for image type',
                path: ['image'],
              });
            }
          }

          // Validate image and videoUrl for video type
          if (data.type === 'video') {
            if (!data.image) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Thumbnail is required for video type',
                path: ['image'],
              });
            }
            if (!data.videoUrl || data.videoUrl.trim() === '') {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Video URL is required for video type',
                path: ['videoUrl'],
              });
            }
            if (data.videoUrl && data.videoUrl.trim() !== '') {
              const urlRegex = /^(https?:\/\/[^\s$.?#].[^\s]*)$/;
              if (!urlRegex.test(data.videoUrl)) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: 'Invalid URL format for video URL',
                  path: ['videoUrl'],
                });
              }
            }
          }
        }),
    )
    .superRefine((blogMedia, ctx) => {
      const sequenceSet = new Set();
      blogMedia.forEach((media, index) => {
        if (media.sequence !== undefined && media.sequence !== null) {
          if (sequenceSet.has(media.sequence)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Duplicate sequence numbers are not allowed',
              path: [index, 'sequence'],
            });
          } else {
            sequenceSet.add(media.sequence);
          }
        }
      });
    }),
});

// Update

export const BlogUpdateSchema = z.object({
  coverImage: z.any().optional(),
  bannerImage: z.any().optional(),
  title: z
    .string()
    .min(1, 'Title is required')
    .refine(
      (val) => val === '' || (val.length >= 2 && val.length <= 100),
      'Title must be between 2 and 100 characters',
    ),
  subtitle: z
    .string()
    .min(1, 'Subtitle is required')
    .refine(
      (val) => val === '' || val.length >= 2,
      'Subtitle must be at least 2 characters',
    ),
  tags: z
    .array(z.string().optional())
    .transform((val) => val.filter((tag) => tag)),
  blogCategory: z.string().min(1, 'Select Blog Category is required'),
  author: z.string().min(1, 'Author Name is required'),
  status: z.boolean(),
  description1: z
    .string()
    .min(1, 'Description is required')
    .refine(
      (val) => val === '' || (val.length >= 10 && val.length <= 500),
      'Description must be between 10 and 500 characters',
    ),
  description2: z
    .string()
    .optional()
    .refine(
      (val) => val === '' || (val.length >= 10 && val.length <= 500),
      'Description must be between 10 and 500 characters',
    ),
  blogMedia: z
    .array(
      z
        .object({
          type: z.enum(['image', 'video'], {
            required_error: 'Type is required',
          }),
          image: z
            .union([z.instanceof(File), z.instanceof(FileList)])
            .optional()
            .nullable()
            .transform((val) => {
              if (!val) return null;
              if (val instanceof FileList) return val.length > 0 ? val[0] : null;
              return val;
            }),
          path: z.string().optional().nullable(),
          sequence: z
            .number({ invalid_type_error: 'Sequence must be a number' })
            .min(1, 'Sequence must be at least 1')
            .max(1000, 'Sequence cannot be greater than 1000')
            .optional()
            .nullable()
            .transform((val) => (val === null || isNaN(val) ? undefined : val)),
          videoUrl: z.string().optional(),
        })
        .superRefine((data, ctx) => {
          const hasExistingPath = data.path && data.path.trim() !== '';
          const hasNewImage = data.image instanceof File && data.image.size > 0;

          // Validate for image type
          if (data.type === 'image') {
            if ((!hasExistingPath && !hasNewImage)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Image is required for image type',
                path: ['image'],
              });
            }
          }

          // Validate for video type
          if (data.type === 'video') {
            if (!hasExistingPath && !hasNewImage) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Thumbnail is required for video type',
                path: ['image'],
              });
            }
            if (!data.videoUrl || data.videoUrl.trim() === '') {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Video URL is required for video type',
                path: ['videoUrl'],
              });
            }
            if (data.videoUrl && data.videoUrl.trim() !== '') {
              const urlRegex = /^(https?:\/\/[^\s$.?#].[^\s]*)$/;
              if (!urlRegex.test(data.videoUrl)) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: 'Invalid URL format for video URL',
                  path: ['videoUrl'],
                });
              }
            }
          }
        }),
    )
    .superRefine((blogMedia, ctx) => {
      const sequenceSet = new Set();
      blogMedia.forEach((media, index) => {
        if (media.sequence !== undefined && media.sequence !== null) {
          if (sequenceSet.has(media.sequence)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Duplicate sequence numbers are not allowed',
              path: [index, 'sequence'],
            });
          } else {
            sequenceSet.add(media.sequence);
          }
        }
      });
    }),
});