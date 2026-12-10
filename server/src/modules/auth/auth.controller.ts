import type { RequestHandler } from 'express';
import type { RegisterInput } from './auth.schemas';
import { registerUser } from './auth.service';

export const register: RequestHandler<Record<string, never>, unknown, RegisterInput> = async (
  req,
  res,
) => {
  const result = await registerUser(req.body);
  res.status(201).json(result);
};
