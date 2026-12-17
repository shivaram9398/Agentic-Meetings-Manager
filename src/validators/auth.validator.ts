import { z } from "zod";

// bcrypt only uses the first 72 bytes of a password and ignores the rest
const BCRYPT_MAX_BYTES = 72;

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.email("Invalid email address").max(254),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .refine((value) => Buffer.byteLength(value, "utf8") <= BCRYPT_MAX_BYTES, {
      message: `Password must be at most ${BCRYPT_MAX_BYTES} bytes`,
    }),
});

// No password rules here, so accounts created under older rules can still log in
export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
