export * from "./generated/api";
export * from "./generated/types";

import { z } from "zod";

export const AuthUserSchema = z.object({
  id: z.string(),
  email: z.string().nullable().optional(),
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  profileImageUrl: z.string().nullable().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;
