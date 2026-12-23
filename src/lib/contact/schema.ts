import { z } from "zod";

// Skip Zod's dynamic Function probe under the production browser CSP.
if (typeof window !== "undefined") z.config({ jitless: true });

// Keep the interactive form and the server's admission checks in sync.
export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters for your name.")
    .max(120, "Use at most 120 characters for your name.")
    .regex(/^[^\p{Cc}]+$/u, "Enter your name on one line."),
  email: z.string().trim().max(254, "Use an address of at most 254 characters.")
    .email("Enter a valid email address."),
  subject: z.string().trim().min(2, "Enter a subject of at least 2 characters.")
    .max(180, "Use at most 180 characters for the subject.")
    .regex(/^[^\p{Cc}]+$/u, "Enter the subject on one line."),
  message: z.string().trim().min(10, "Write a message of at least 10 characters.")
    .max(8000, "Keep your message within 8,000 characters or email me directly.")
    .refine(text => !/\p{Cc}/u.test(text.replace(/[\t\n\r]/g, "")), "Remove non-printing control characters."),
  website: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
