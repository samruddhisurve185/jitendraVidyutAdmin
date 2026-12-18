import { z } from 'zod';

export const ENQUIRY_STATUSES = [
  'New',
  'In Progress',
  'Resolved',
  'Closed',
  'Cancelled',
];

export const ENQUIRY_DURATIONS = [
  { value: 'all', label: 'All Duration' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last7days', label: 'Last 7 Days' },
  { value: 'last30days', label: 'Last 30 Days' },
  { value: 'thisMonth', label: 'This Month' },
  { value: 'lastMonth', label: 'Last Month' },
  { value: 'thisYear', label: 'This Year' },
];

export const EnquiryStatusUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES, {
    errorMap: () => ({ message: 'Status is required' }),
  }),
  followupdate: z.string().trim().optional().default(''),
  adminRemark: z
    .string()
    .trim()
    .max(1000, { message: 'Admin remark must be less than 1000 characters' })
    .optional()
    .default(''),
});

export const EnquiryAddSchema = z.object({
  firstName: z
    .string()
    .trim()
    .nonempty({ message: 'First name is required' })
    .max(60, { message: 'First name must be less than 60 characters' }),
  lastName: z
    .string()
    .trim()
    .nonempty({ message: 'Last name is required' })
    .max(60, { message: 'Last name must be less than 60 characters' }),
  countryCode: z
    .string()
    .trim()
    .nonempty({ message: 'Country code is required' })
    .max(10, { message: 'Country code is too long' }),
  phone: z
    .string()
    .trim()
    .nonempty({ message: 'Phone number is required' })
    .regex(/^[0-9\s-]{6,15}$/, {
      message: 'Please enter a valid phone number',
    }),
  email: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      { message: 'Please enter a valid email address' },
    ),
  subject: z
    .string()
    .trim()
    .nonempty({ message: 'Subject is required' })
    .max(150, { message: 'Subject must be less than 150 characters' }),
  message: z
    .string()
    .trim()
    .nonempty({ message: 'Message is required' })
    .max(2000, { message: 'Message must be less than 2000 characters' }),
  status: z.enum(ENQUIRY_STATUSES).default('New'),
  followupdate: z.string().trim().optional().default(''),
  adminRemark: z.string().trim().max(1000).optional().default(''),
});
