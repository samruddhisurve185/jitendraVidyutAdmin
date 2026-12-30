import { z } from "zod"

export const StationSchema = z.object({
  name: z
    .string().trim()
    .nonempty({ message: "Station name is required" })
    .min(2, { message: "Name must be at least 2 characters" })
    .max(50, { message: "Name must be less than 100 characters" }),
  status: z.enum(["active", "inactive"], {
    required_error: "Status is required",
  }),
})