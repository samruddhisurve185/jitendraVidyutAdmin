import { z } from "zod"

// Validation schema for adding a new office user (with password fields)
export const UserAddSchema = z
  .object({
    firstName: z
      .string().trim()
      .nonempty({ message: "First name is required." })
      .min(2, { message: "First Name must be at least 2 characters" })
      .max(30, { message: "First Name must be less than 30 characters" })
      .regex(/^[A-Za-z]+$/, { message: "Enter valid first name" }),
    lastName: z
      .string().trim()
      .nonempty({ message: "Last name is required." })
      .min(2, { message: "Last Name must be at least 2 characters" })
      .max(30, { message: "Last Name must be less than 30 characters" })
      .regex(/^[A-Za-z]+$/, { message: "Enter valid last name" }),
    phoneNumber: z
      .string().trim()
      .nonempty({ message: "Phone number is required." })
      .regex(/^[6-9]\d{9}$/, { message: "Enter valid phone number" }),
    email: z
      .string().trim()
      .nonempty({ message: "Email is required." })
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: "Enter valid email" }),
    password: z
      .string().trim()
      .nonempty({ message: "Password is required." })
      .min(8, { message: "Password must be at least 8 characters long." })
      .regex(/[A-Z]/, {
        message: "Password must contain at least one uppercase letter.",
      })
      .regex(/[a-z]/, {
        message: "Password must contain at least one lowercase letter.",
      })
      .regex(/\d/, {
        message: "Password must contain at least one number.",
      })
      .regex(/[!@#$%^&*(),.?":{}|<>]/, {
        message: "Password must contain at least one special character.",
      }),
    confirmPassword: z.string().trim().nonempty({ message: "Confirm password is required." }),
    roleId: z.string().trim().nonempty({ message: "Role is required." }),
    status: z.string().trim().nonempty({ message: "Status is required." }),
    profileImage: z.any().optional(),
  })
  // Check if passwords match
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })
  // Additional check: if confirmPassword is filled but password is empty
  .refine(
    (data) => {
      if (!data.password && data.confirmPassword) return false
      return true
    },
    {
      message: "Please enter password before confirming it.",
      path: ["password"],
    },
  )

// Validation schema for editing an office user (no password fields)
export const UserEditSchema = z.object({
  firstName: z
    .string()
    .trim()
    .nonempty({ message: "First name is required" })
    .min(2, { message: "First Name must be at least 2 characters" })
    .max(30, { message: "First Name must be less than 30 characters" })
    .regex(/^[A-Za-z]+$/, { message: "Enter valid first name" }),
  lastName: z
    .string()
    .trim()
    .nonempty({ message: "Last name is required" })
    .min(2, { message: "Last Name must be at least 2 characters" })
    .max(30, { message: "Last Name must be less than 30 characters" })
    .regex(/^[A-Za-z]+$/, { message: "Enter valid last name" }),
  phoneNumber: z
    .string()
    .trim()
    .nonempty({ message: "Phone number is required." })
    .regex(/^[6-9]\d{9}$/, { message: "Enter valid phone number" }),
  email: z
    .string()
    .trim()
    .nonempty({ message: "Email is required." })
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: "Enter valid email" }),
  roleId: z.string().trim().nonempty({ message: "Role is required." }),
  status: z.string().trim().nonempty({ message: "Status is required." }),
  profileImage: z.any().optional(),
  removeImage: z
    .boolean()
    .optional()
    .default(false),
});
