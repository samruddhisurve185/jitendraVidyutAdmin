// import { z } from 'zod';

// export const getSigninSchema = () => {
//   return z.object({
//     email: z
//       .string().trim()
//       .email({ message: 'Please enter a valid email address.' })
//       .min(1, { message: 'Email is required.' }),
//     password: z
//       .string().trim()
//       .min(6, { message: 'Password must be at least 6 characters long.' })
//       .min(1, { message: 'Password is required.' }),
//     rememberMe: z.boolean().optional(),
//   });
// };
// schemas/signinSchema.js
import { z } from "zod";

export const SignInSchema = z.object({
  number: z
    .string().trim()
    .nonempty({ message: "Phone number is required." })
    .regex(/^[6-9]\d{9}$/, {
      message: "Enter valid phone number",
    }),
  password: z
    .string().trim()
    .nonempty({ message: "Password is required." })
    .min(8, { message: "Password must be at least 8 characters long." })
    .regex(/[A-Z]/, { message: "Must include at least one uppercase letter." })
    .regex(/[a-z]/, { message: "Must include at least one lowercase letter." })
    .regex(/\d/, { message: "Must include at least one number." })
    .regex(/[!@#$%^&*(),.?":{}|<>]/, {
      message: "Must include at least one special character.",
    }),
});
