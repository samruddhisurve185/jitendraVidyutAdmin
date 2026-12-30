import { z } from "zod";

export const PincodeSchema = z.object({
  pincodeCategory: z.enum(["A", "B", "C", "D"], {
    errorMap: () => ({ message: "Pincode Category is required and must be A, B, C, or D." }),
  }),
  pinCode: z
    .string().trim()
    .nonempty({ message: "Pin Code is required." })
    .regex(/^\d{6}$/, { message: "Pin Code must be exactly 6 digits." }),
  status: z.string().trim().nonempty({ message: "Status is required." }),
});
