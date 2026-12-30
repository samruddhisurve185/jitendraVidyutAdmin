import { z } from "zod";

export const SEOPageSchema = z.object({
  name: z.string().trim()
    .min(2, { message: "Page name must be at least 2 characters" })
    .max(180, { message: "Page name must be at most 180 characters" })
    .regex(/^[^0-9]+$/, { message: "Page name must contain only text" }),
  status: z.string().trim().nonempty({ message: "Status is required" })
});