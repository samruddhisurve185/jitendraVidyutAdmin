import { z } from "zod"

export const FormInputSchema = z.object({
  name: z
    .string().trim()
    .nonempty({ message: "Name is required." })
    .min(2, { message: "Name must be at least 2 characters long." })
    .max(50, { message: "Name must be less than 50 characters." }),

    icon: z
    .string().trim()
    .nonempty({ message: "Icon name is required." })
    .min(2, { message: "Icon name must be at least 2 characters." })
    .max(50, { message: "Icon name must be less than 50 characters." }),

  sequence: z
    .number()
    .min(1, { message: "Sequence is required." })
    .max(999, { message: "Sequence must be less than 1000." }),

  status: z.string().trim().nonempty({ message: "Status is required." }),

  regex: z.string().trim().optional()
})