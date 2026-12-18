import { z } from "zod";

export const SEOPageSchema = z.object({
  name: z.string().trim()
    .nonempty({ message: "Page name is required" })
    .min(2, { message: "Page name must be at least 2 characters" })
    .max(100, { message: "Page name must be less than 100 characters" }),
  status: z.string().trim().nonempty({ message: "Status is required" })
});