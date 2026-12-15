
const { z } = require("zod");

const createUrlSchema = z.object({
  originalUrl: z
    .string()
    .trim()
    .url("Please enter a valid URL")
    .refine((value) => {
      try {
        const parsedUrl = new URL(value);
        return ["http:", "https:"].includes(parsedUrl.protocol);
      } catch {
        return false;
      }
    }, "Only HTTP and HTTPS URLs are allowed"),

  customAlias: z
    .string()
    .trim()
    .min(3, "Alias must contain at least 3 characters")
    .max(30, "Alias cannot exceed 30 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Alias can contain only letters, numbers, hyphens and underscores"
    )
    .transform((value) => value.toLowerCase())
    .optional(),

  expiresAt: z
    .string()
    .datetime({ offset: true })
    .refine(
      (value) => new Date(value).getTime() > Date.now(),
      "Expiration date must be in the future"
    )
    .optional(),
});

module.exports = { createUrlSchema };
