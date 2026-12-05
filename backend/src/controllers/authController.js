import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { sendEmailAlert } from '../services/emailService.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { makeInitials, USER_ROLES } from '../utils/constants.js';
import { signToken } from '../utils/jwt.js';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  role: z.enum(USER_ROLES).default('student'),
  year: z.string().trim().optional(),
  department: z.string().trim().optional(),
  college: z.string().trim().optional(),
  managedClubId: z.string().trim().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid campus email address.'),
  password: z.string().min(1, 'Password is required.'),
});

const demoSchema = z.object({
  role: z.enum(USER_ROLES),
  userId: z.string().trim().optional(),
});

const forgotSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

const DEMO_USER_IDS = new Set([
  'stu-1',
  'stu-2',
  'stu-3',
  'stu-4',
  'stu-5',
  'head-dance',
  'head-coding',
  'admin-1',
]);

export const register = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const normalizedEmail = input.email.toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError(409, 'An account with this email already exists. Please log in instead.');
  }

  const prefix =
    input.role === 'student' ? 'stu' : input.role === 'club_head' ? 'head' : 'admin';
  const id = `${prefix}-${Date.now()}`;
  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await User.create({
    id,
    name: input.name,
    email: normalizedEmail,
    passwordHash,
    role: input.role,
    year: input.role === 'student' ? input.year || '1st Year' : undefined,
    department: input.department || 'Computer Science & Engineering',
    college: input.college || 'Pacific Institute of Technology',
    bio:
      input.role === 'student'
        ? 'New student on Club Connect exploring campus clubs and opportunities.'
        : 'Campus organization leader on Club Connect.',
    avatarInitials: makeInitials(input.name),
    avatarAccent: 'from-[#0b8a78] to-[#0284c7]',
    skills: input.role === 'student' ? ['Coding', 'Leadership'] : ['Leadership'],
    interests: input.role === 'student' ? ['Coding', 'Leadership'] : ['Leadership'],
    managedClubId:
      input.role === 'club_head' ? input.managedClubId || 'club-dance' : undefined,
  });

  const targetPage =
    input.role === 'student'
      ? 'student_profile'
      : input.role === 'club_head'
        ? 'head_dashboard'
        : 'admin_overview';

  await Notification.create({
    id: `notif-welcome-${Date.now()}`,
    userId: user.id,
    type: 'recommendation',
    title: 'Welcome to Club Connect',
    message:
      input.role === 'student'
        ? 'Add your skills and upload verified talent proofs to unlock accurate club match scores.'
        : 'Your campus portal is ready. Review incoming matches and manage your workspace.',
    createdAt: 'Just now',
    isRead: false,
    targetPage,
  });

  await sendEmailAlert({
    to: user.email,
    subject: 'Welcome to Club Connect',
    text: `Hi ${user.name}, your ${user.role.replace('_', ' ')} account on Club Connect is now active.`,
  });

  const token = signToken(user);
  res.status(201).json({
    ok: true,
    data: { token, user: user.toJSON() },
  });
});

export const login = asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const normalizedEmail = input.email.toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const isValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValid) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const token = signToken(user);
  res.json({
    ok: true,
    data: { token, user: user.toJSON() },
  });
});

export const demoLogin = asyncHandler(async (req, res) => {
  const input = demoSchema.parse(req.body);

  let user;
  if (input.userId) {
    if (!DEMO_USER_IDS.has(input.userId)) {
      throw new AppError(403, 'Demo login is only permitted for seeded demo accounts.');
    }
    user = await User.findOne({ id: input.userId });
  } else {
    user = await User.findOne({ role: input.role, id: { $in: Array.from(DEMO_USER_IDS) } });
  }

  if (!user) {
    throw new AppError(404, 'Demo account not found. Please run database seed.');
  }

  const token = signToken(user);
  res.json({
    ok: true,
    data: { token, user: user.toJSON() },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    ok: true,
    data: { user: req.user.toJSON() },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = forgotSchema.parse(req.body);
  const user = await User.findOne({ email: email.toLowerCase() });

  if (user) {
    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.passwordResetToken = hashed;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    await sendEmailAlert({
      to: user.email,
      subject: 'Club Connect Password Reset Request',
      text: `Use this reset token within 1 hour to reset your password: ${rawToken}`,
    });
  }

  res.json({
    ok: true,
    data: {
      message:
        'If an account exists for that email, a password reset instruction has been dispatched.',
    },
  });
});
