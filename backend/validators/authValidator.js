
const { z } = require("zod");

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(50, "Name cannot exceed 50 characters"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .toLowerCase(),

  password: z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password cannot exceed 72 UTF-8 bytes"
  ),
});

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .toLowerCase(),

  password: z
  .string()
  .min(1, "Password is required")
  .refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Password cannot exceed 72 UTF-8 bytes"
  ),
});

module.exports = {
  registerSchema,
  loginSchema,
};
