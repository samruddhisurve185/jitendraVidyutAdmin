import { z } from 'zod';
import { isValidPhoneNumber } from 'react-phone-number-input';

export const ENQUIRY_STATUSES = [
  'New',
  'Inprogress',
  'Not-Intrested',
  'Won',
  'Closed',
];

export const ENQUIRY_NO_FOLLOWUP_STATUSES = [
  'Won',
  'Not-Intrested',
  'Closed',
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
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Admin remark must be at least 2 characters',
    }),
});

export const EnquiryAddSchema = z.object({
  firstName: z
    .string()
    .trim()
    .nonempty({ message: 'First name is required' })
    .min(2, { message: 'First name must be at least 2 characters' })
    .max(60, { message: 'First name must be less than 60 characters' }),
  lastName: z
    .string()
    .trim()
    .nonempty({ message: 'Last name is required' })
    .min(2, { message: 'Last name must be at least 2 characters' })
    .max(60, { message: 'Last name must be less than 60 characters' }),
  countryCode: z
    .string()
    .trim()
    .nonempty({ message: 'Country code is required' })
    .regex(/^\+\d+$/, { message: 'Enter valid country code' }),
  phone: z
    .string()
    .trim()
    .nonempty({ message: 'Phone number is required' })
    .refine((value) => isValidPhoneNumber(value || ''), {
      message: 'Please enter valid phone number',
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
  serviceId: z
    .string()
    .trim()
    .nonempty({ message: 'Please select a service' }),
  subject: z.string().trim().optional().default(''),
  consentFlag: z.boolean().default(true),
  message: z
    .string()
    .trim()
    .nonempty({ message: 'Message is required' })
    .min(2, { message: 'Message must be at least 2 characters' })
    .max(2000, { message: 'Message must be less than 2000 characters' }),
  status: z.enum(ENQUIRY_STATUSES).default('New'),
  followupdate: z.string().trim().optional().default(''),
  adminRemark: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .default('')
    .refine((val) => !val || val.length >= 2, {
      message: 'Admin remark must be at least 2 characters',
    }),
});
