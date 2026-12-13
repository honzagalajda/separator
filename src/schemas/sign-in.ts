import { z } from "zod";

export const signInSchema = z.object({
  email: z.email("Enter your email address."),
  password: z.string().min(6, "Use at least 6 characters."),
  // Here only so log in and sign up share one form shape; only sign up requires it.
  agreeToTerms: z.boolean().optional(),
});

export const PASSWORD_RULES = [
  {
    label: "An uppercase letter",
    pattern: /[A-Z]/,
    message: "Add an uppercase letter.",
  },
  { label: "A number", pattern: /\d/, message: "Add a number." },
  {
    label: "A special character, like ! or #",
    pattern: /[^A-Za-z0-9]/,
    message: "Add a special character, like ! or #.",
  },
];

// Only new passwords get the strength rules, so older accounts can still log in.
export const signUpSchema = signInSchema.extend({
  password: PASSWORD_RULES.reduce(
    (password, rule) => password.regex(rule.pattern, rule.message),
    signInSchema.shape.password,
  ),
  agreeToTerms: signInSchema.shape.agreeToTerms.refine(
    Boolean,
    "Agree to the Terms of Service to create an account.",
  ),
});

// The email step checks only the email; the hidden password field is still in the form.
export const emailSchema = signInSchema.extend({ password: z.string() });

export type SignInInput = z.infer<typeof signInSchema>;
