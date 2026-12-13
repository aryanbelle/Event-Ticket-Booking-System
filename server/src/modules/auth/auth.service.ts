import bcrypt from 'bcryptjs';
import { env } from '../../config/env.js';
import { User } from '../../models/User.js';
import type { UserDocument, UserRole } from '../../models/User.js';
import { AppError } from '../../utils/AppError.js';
import { signAccessToken } from '../../utils/jwt.js';
import { isDuplicateKeyError } from '../../utils/mongoErrors.js';
import type { LoginInput, RegisterInput } from './auth.schemas.js';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

const EMAIL_IN_USE_MESSAGE = 'An account with this email already exists';
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

const toAuthResult = (user: UserDocument): AuthResult => {
  const userId = String(user._id);

  return {
    user: {
      id: userId,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token: signAccessToken({ sub: userId, role: user.role }),
  };
};

export const registerUser = async (input: RegisterInput): Promise<AuthResult> => {
  const existingUser = await User.exists({ email: input.email });

  if (existingUser) {
    throw new AppError(409, 'EMAIL_IN_USE', EMAIL_IN_USE_MESSAGE);
  }

  const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);

  try {
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'user',
    });

    return toAuthResult(user);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, 'EMAIL_IN_USE', EMAIL_IN_USE_MESSAGE);
    }

    throw error;
  }
};

export const loginUser = async (input: LoginInput): Promise<AuthResult> => {
  const user = await User.findOne({ email: input.email }).select('+passwordHash').exec();

  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);

  if (!passwordMatches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', INVALID_CREDENTIALS_MESSAGE);
  }

  return toAuthResult(user);
};
