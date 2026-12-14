import { z } from "zod"

export const OwnerAddSchema = z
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
    status: z.string().trim().nonempty({ message: "Status is required." }),
    gender: z.enum(["Male", "Female", "Other"], {
      message: "Gender must be Male, Female, or Other",
    }),
  })

export const OwnerEditSchema = z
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
    status: z.string().trim().nonempty({ message: "Status is required." }),
    gender: z.enum(["Male", "Female", "Other"], {
      message: "Gender must be Male, Female, or Other",
    }),
  })
