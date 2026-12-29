import { z } from 'zod';

export const CareerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(180, { message: 'Name must be at most 180 characters' }),
    // .regex(/^[^0-9]+$/, {
    //   message: 'Name must contain only text',
    // }),
  // .regex(/^[A-Za-z0-9&.\-/',\s]+$/, {
  //   message:
  //     'Name must contain only letters, numbers, and certain special characters.',
  // }),
  jobType: z.string().trim().nonempty({ message: 'Job Type is required' }),
  opening: z
    .string()
    .trim()
    .nonempty({ message: 'Opening is required' })
    .regex(/^\d+$/, { message: 'Opening must be a valid number' }),
  experience: z
    .string()
    .trim()
    .nonempty({ message: 'Experience is required' })
    .min(2, { message: 'Experience must be at least 2 characters' })
    .max(100, { message: 'Experience must be less than 100 characters' }),
  location: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Location must be at least 2 characters',
    }),
  workMode: z.string().trim().nonempty({ message: 'Work Mode is required' }),
  department: z
    .string()
    .trim()
    .nonempty({ message: 'Department is required' })
    .min(2, { message: 'Department must be at least 2 characters' })
    .max(100, { message: 'Department must be less than 100 characters' }),
  shortDescription: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Short description must be at least 2 characters',
    }),
  description: z
    .string()
    .trim()
    .nonempty({ message: 'Description is required' })
    .min(10, { message: 'Description must be at least 10 characters' }),
  sequence: z
    .number({ invalid_type_error: 'Sequence is required.' })
    .int({ message: 'Sequence must be a whole number (no decimals).' })
    .min(1, { message: 'Sequence must be greater than 0.' })
    .max(999, { message: 'Sequence must be less than 1000.' }),
  status: z.string().trim().nonempty({ message: 'Status is required.' }),
});
