import { z } from 'zod';
import { User } from '../models/User.js';
import { Transaction } from '../models/Transaction.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';
import { env } from '../config/env.js';
import { ApiError } from '../middleware/errorHandler.js';

export const registerSchema = z.object({
  email: z.string().email().max(255),
  username: z.string().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const register = async (req, res) => {
  const { email, username, password } = req.body;

  const exists = await User.findOne({ $or: [{ email }, { username }] });
  if (exists) throw new ApiError(409, 'Email or username already in use');

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    email,
    username,
    passwordHash,
    coins: env.SIGNUP_BONUS_COINS,
  });

  await Transaction.create({
    userId: user._id,
    type: 'signup_bonus',
    coins: env.SIGNUP_BONUS_COINS,
    status: 'success',
  });

  const token = signToken({ sub: user._id.toString() });
  res.status(201).json({ token, user: user.toSafeJSON() });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(401, 'Invalid credentials');
  const ok = await comparePassword(password, user.passwordHash);
  if (!ok) throw new ApiError(401, 'Invalid credentials');
  const token = signToken({ sub: user._id.toString() });
  res.json({ token, user: user.toSafeJSON() });
};

export const me = async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
};
