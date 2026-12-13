import type { RequestHandler } from 'express';
import type { LoginInput, RegisterInput } from './auth.schemas.js';
import { loginUser, registerUser } from './auth.service.js';

export const register: RequestHandler<Record<string, never>, unknown, RegisterInput> = async (
  req,
  res,
) => {
  const result = await registerUser(req.body);
  res.status(201).json(result);
};

export const login: RequestHandler<Record<string, never>, unknown, LoginInput> = async (
  req,
  res,
) => {
  const result = await loginUser(req.body);
  res.status(200).json(result);
};
