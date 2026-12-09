import { z } from "zod/v4";

const email = z.email({
  error: (issue) => (issue.input ? "Enter a valid email address" : "Enter your email"),
});

// Clerk caps passwords at 72 characters; 15 is our minimum.
const newPassword = z.string().min(15, "Use at least 15 characters").max(72, "Use 72 characters or fewer");

const matching = (data) => data.password === data.confirmPassword;
const mismatch = { path: ["confirmPassword"], message: "Passwords don't match" };

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ password: newPassword, confirmPassword: z.string() })
  .refine(matching, mismatch);

export const signupSchema = z
  .object({ email, password: newPassword, confirmPassword: z.string() })
  .refine(matching, mismatch);
