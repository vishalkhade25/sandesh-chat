import { z } from "zod";

export const connectionSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Please enter at least 3 characters to search a user")
    .max(20, "Username is too long")
    .regex(/^[a-z0-9_]+$/, "Only letters, numbers and _ are allowed"),
});

export const actionSchema = z.object({
  action: z
    .string()
    .toLowerCase()
    .pipe(z.enum(["accept", "reject"])),
});
