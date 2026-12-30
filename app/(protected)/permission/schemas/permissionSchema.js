import { z } from "zod";

export const PermissionSchema = z.object({
  panelName: z.enum(["User Management", "Content Management", "Other Management", "Dashboard", "Website Management", 'SEO Management'], {
    errorMap: () => ({ message: "Panel is required and must be one of the specified options." }),
  }),
  displayTabName: z
    .string().trim()
    .nonempty({ message: "Display tab name is required." })
    .min(2, { message: "Display tab name must be at least 2 characters." })
    .max(100, { message: "Display tab name must be less than 100 characters." }),
  // tabName: z
  //   .string().trim()
  //   .nonempty({ message: "Tab name is required." })
  //   // .min(2, { message: "Tab name must be at least 2 characters." })
  //   .max(100, { message: "Tab name must be less than 100 characters." }),
  // slug: z
  //   .string().trim()
  //   .nonempty({ message: "Slug is required." })
  //   // .min(2, { message: "Slug must be at least 2 characters." })
  //   .max(100, { message: "Slug must be less than 100 characters." })
  //   .regex(/^[a-z0-9-]+$/, { message: "Slug must contain only lowercase letters, numbers, and hyphens." }),
});