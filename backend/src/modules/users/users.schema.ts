import { z } from "zod";

export const getUserParamsSchema = z.object({
  id: z.string(),
});

export const updateUserBodySchema = z.object({
  name: z.string().min(1).max(100).trim().optional(),
  email: z.string().email().trim().optional(),
  image: z.string().url().nullable().optional(),
});

export type GetUserParams = z.infer<typeof getUserParamsSchema>;
export type UpdateUserBody = z.infer<typeof updateUserBodySchema>;
