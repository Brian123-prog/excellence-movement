import { z } from "zod";

// Admin is deliberately excluded — registration can only ever create a
// student or tutor account. See DESIGN notes in the profiles migration.
export const registrableRoles = ["student", "tutor"] as const;

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(120),
    email: z.string().trim().toLowerCase().email("Enter a valid email"),
    phone: z
      .string()
      .trim()
      .min(7, "Enter a valid phone number")
      .max(30)
      .optional()
      .or(z.literal("")),
    role: z.enum(registrableRoles, { message: "Select a role" }),
    departmentId: z.string().uuid().optional().or(z.literal("")),
    level: z.string().trim().max(50).optional().or(z.literal("")),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/[0-9]/, "Include a number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export type LoginInput = z.infer<typeof loginSchema>;
