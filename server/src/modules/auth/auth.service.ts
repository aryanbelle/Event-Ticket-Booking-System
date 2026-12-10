import bcrypt from 'bcryptjs';
import { env } from '../../config/env';
import { User } from '../../models/User';
import type { UserRole } from '../../models/User';
import { AppError } from '../../utils/AppError';
import { signAccessToken } from '../../utils/jwt';
import { isDuplicateKeyError } from '../../utils/mongoErrors';
import type { RegisterInput } from './auth.schemas';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface RegistrationResult {
  user: PublicUser;
  token: string;
}

const EMAIL_IN_USE_MESSAGE = 'An account with this email already exists';

export const registerUser = async (input: RegisterInput): Promise<RegistrationResult> => {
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
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, 'EMAIL_IN_USE', EMAIL_IN_USE_MESSAGE);
    }

    throw error;
  }
};
