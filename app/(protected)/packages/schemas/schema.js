import { z } from "zod";

const requiredNumberFromString = (fieldName, minValue = 0, maxValue) =>
  z
    .string({
      required_error: `${fieldName} is required`,
    })
    .trim()
    .nonempty(`${fieldName} is required`)
    .pipe(
      z.coerce
        .number()
        .refine((val) => !Number.isNaN(val), {
          message: `${fieldName} must be a valid number`,
        })
        .refine((val) => val >= minValue, {
          message: `${fieldName} must be at least ${minValue}`,
        })
        .refine((val) => (maxValue !== undefined ? val <= maxValue : true), {
          message: maxValue !== undefined ? `${fieldName} cannot exceed ${maxValue}` : '',
        }),
    );

export const PackageFormSchema = z.object({
  image: z
    .any()
    .optional()
    .refine(
      (files) =>
        !files || files.length === 0 || files?.[0]?.type?.startsWith("image/"),
      "File must be an image",
    ),

  name: z
    .string()
    .trim()
    .nonempty({ message: "Name is required." })
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters")
    .regex(/^[a-zA-Z0-9 ]+$/, {
      message: "Only letters, numbers and spaces are allowed.",
    }),


  status: z.boolean().default(true),
  removeImage: z
    .boolean()
    .optional()
    .default(false),

  ranking: requiredNumberFromString("Ranking", 1),
  studioCommission: requiredNumberFromString("Studio Commission", 0, 100),
  freelancerCommission: requiredNumberFromString("Freelancer Commission", 0, 100),
  freeTrialDuration: requiredNumberFromString("Free Trial Duration", 1, 365),

  tenures: z
    .array(
      z.object({
        duration: requiredNumberFromString("Duration", 1, 365),
        mrpStudio: requiredNumberFromString("MRP for Studio", 0, 100000),
        discountPriceStudio: requiredNumberFromString("Discount Price for Studio", 0, 100000),
        minPriceCapStudio: requiredNumberFromString("Min Price Cap for Studio", 0, 100000),
        mrpFreelancer: requiredNumberFromString("MRP for Freelancer", 0, 100000),
        discountPriceFreelancer: requiredNumberFromString("Discount Price for Freelancer", 0, 100000),
        minPriceCapFreelancer: requiredNumberFromString("Min Price Cap for Freelancer", 0, 100000),
      }),
    )
    .superRefine((tenures, ctx) => {
      // Ensure durations are unique
      const durations = tenures.map((t) => t.duration);
      durations.forEach((d, i) => {
        if (durations.indexOf(d) !== i) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Duplicate duration ${d} is not allowed`,
            path: [i, "duration"],
          });
        }
      });

      // Validate discount < MRP and minCap < discount
      tenures.forEach((t, i) => {
        if (t.discountPriceStudio >= t.mrpStudio) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Discount price must be less than MRP",
            path: [i, "discountPriceStudio"],
          });
        }
        if (t.discountPriceFreelancer >= t.mrpFreelancer) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Discount price must be less than MRP",
            path: [i, "discountPriceFreelancer"],
          });
        }
        if (t.minPriceCapStudio > t.discountPriceStudio) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Min Price Cap must be less than Discount Price",
            path: [i, "minPriceCapStudio"],
          });
        }
        if (t.minPriceCapFreelancer > t.discountPriceFreelancer) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Min Price Cap must be less than Discount Price",
            path: [i, "minPriceCapFreelancer"],
          });
        }
      });
    }),

  services: z.array(z
    .string())
    .min(1, "At least one service must be selected"),
});
