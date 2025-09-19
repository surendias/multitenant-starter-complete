import { z } from "zod";

export const SignupSchema = z.object({
  body: z.object({
    email: z.string().email(),
    username: z.string().min(3),
    password: z.string().min(8),
    organizationName: z.string().min(2)
  })
});

export const LoginSchema = z.object({
  body: z.object({
    usernameOrEmail: z.string(),
    password: z.string().min(8),
    orgId: z.string().optional()
  })
});
