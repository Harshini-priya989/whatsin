import { z } from 'zod';
import { User } from '../models/User.js';
import { signToken } from '../services/tokenService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

function authPayload(user) {
  return {
    token: signToken(user),
    user: { id: user._id, name: user.name, email: user.email }
  };
}

export const register = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const exists = await User.exists({ email: input.email.toLowerCase() });
  if (exists) throw new AppError('Email is already registered', 409);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash: await User.hashPassword(input.password)
  });
  res.status(201).json(authPayload(user));
});

export const login = asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await User.findOne({ email: input.email.toLowerCase() });
  if (!user || !(await user.verifyPassword(input.password))) throw new AppError('Invalid email or password', 401);
  res.json(authPayload(user));
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email } });
});
