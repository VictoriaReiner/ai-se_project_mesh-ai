import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.js';

export const registerUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { email, password, name } = req.body;

  // 1. Check all fields are there
  if (!email || !password || !name) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'email, password, and name are required' },
    });
    return;
  }

  // 2. Check password length
  if (password.length < 8) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'Password must be at least 8 characters' },
    });
    return;
  }

  // 3. Check the email isn't taken
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(409).json({
      success: false,
      data: null,
      error: { message: 'Email is already in use' },
    });
    return;
  }

  // 4. Hash the password and save the user
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ email, password: hashedPassword, name });

  // 5. Send back the user WITHOUT the password
  res.status(201).json({
    success: true,
    data: { userId: user._id, email: user.email, name: user.name },
    error: null,
  });
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  // 1. Check both fields are there
  if (!email || !password) {
    res.status(400).json({
      success: false,
      data: null,
      error: { message: 'email and password are required' },
    });
    return;
  }

  // 2. Find the user and check the password
  const user = await User.findOne({ email });
  const passwordMatches = user
    ? await bcrypt.compare(password, user.password)
    : false;

  if (!user || !passwordMatches) {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Invalid email or password' },
    });
    return;
  }

  // 3. Create the login token with the user's ID inside
  const token = jwt.sign(
    { userId: String(user._id) },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' },
  );

  res.status(200).json({
    success: true,
    data: {
      token,
      user: { userId: user._id, email: user.email, name: user.name },
    },
    error: null,
  });
};

export const getCurrentUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await User.findById(req.user!.userId);

  if (!user) {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Invalid or expired token' },
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: { userId: user._id, email: user.email, name: user.name },
    error: null,
  });
};
