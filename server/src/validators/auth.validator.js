import { z } from "zod";

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name is too long"),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username is too long")
    .regex(/^[a-z0-9_]+$/, "Only letters, numbers and _ are allowed"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  phoneNumber: z
    .string()
    .regex(/^\+91[6-9]\d{9}$/, "Enter a valid number like +919876543210"),
  password: z
    .string()
    .min(8, "Password must contain atleast 8 characters")
    .max(64, "Password is too long"),
});

export const loginSchema = z.object({
  email: z.string().toLowerCase().trim().pipe(z.email("Enter a valid email")),
  password: z
    .string()
    .min(8, "Password must contain atleast 8 characters")
    .max(64, "Password is too long"),
});
