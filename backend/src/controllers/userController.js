import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { makeInitials, SKILL_TAGS } from '../utils/constants.js';

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).optional(),
  year: z.string().trim().optional(),
  department: z.string().trim().optional(),
  college: z.string().trim().optional(),
  bio: z.string().trim().max(1000).optional(),
  skills: z.array(z.enum(SKILL_TAGS)).optional(),
  interests: z.array(z.enum(SKILL_TAGS)).optional(),
  avatarUrl: z.string().trim().optional(),
});

const toggleSkillSchema = z.object({
  skill: z.enum(SKILL_TAGS),
});

export const listUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;
  const query = {};

  if (req.user.role === 'club_head') {
    // Club heads can inspect student profiles + themselves, never admin metadata
    query.$or = [{ role: 'student' }, { id: req.user.id }];
  } else if (role && role !== 'all') {
    query.role = role;
  }

  const users = await User.find(query).sort({ createdAt: 1 });
  res.json({ ok: true, data: { users } });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const patch = updateProfileSchema.parse(req.body);
  const user = await User.findOne({ id: req.user.id });
  if (!user) throw new AppError(404, 'User not found.');

  if (patch.name !== undefined) {
    user.name = patch.name;
    user.avatarInitials = makeInitials(patch.name);
  }
  if (patch.year !== undefined) user.year = patch.year;
  if (patch.department !== undefined) user.department = patch.department;
  if (patch.college !== undefined) user.college = patch.college;
  if (patch.bio !== undefined) user.bio = patch.bio;
  if (patch.avatarUrl !== undefined) user.avatarUrl = patch.avatarUrl;

  if (patch.skills !== undefined) {
    const unique = Array.from(new Set(patch.skills));
    user.skills = unique;
    user.interests = unique;
  } else if (patch.interests !== undefined) {
    const unique = Array.from(new Set(patch.interests));
    user.interests = unique;
    user.skills = unique;
  }

  await user.save();
  res.json({ ok: true, data: { user: user.toJSON() } });
});

export const toggleMySkill = asyncHandler(async (req, res) => {
  const { skill } = toggleSkillSchema.parse(req.body);
  const user = await User.findOne({ id: req.user.id });
  if (!user) throw new AppError(404, 'User not found.');

  const exists = user.skills.includes(skill);
  const nextSkills = exists
    ? user.skills.filter((s) => s !== skill)
    : [...user.skills, skill];

  user.skills = nextSkills;
  user.interests = nextSkills;
  await user.save();

  res.json({ ok: true, data: { user: user.toJSON() } });
});

export const uploadMyAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError(400, 'Please upload an image file.');
  }

  const user = await User.findOne({ id: req.user.id });
  if (!user) throw new AppError(404, 'User not found.');

  user.avatarUrl = `/api/users/${user.id}/avatar?v=${Date.now()}`;
  user.set('avatarFile', req.file.filename, { strict: false });
  // Persist filename in avatarUrl query or alongside on disk using deterministic map
  const avatarDest = path.join(env.uploadsDir, `avatar-${user.id}${path.extname(req.file.filename)}`);
  fs.renameSync(req.file.path, avatarDest);

  await user.save();
  res.json({ ok: true, data: { user: user.toJSON() } });
});

export const getUserAvatar = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const files = fs.readdirSync(env.uploadsDir);
  const match = files.find((f) => f.startsWith(`avatar-${id}.`));
  if (!match) {
    throw new AppError(404, 'Avatar image not found.');
  }
  res.sendFile(path.join(env.uploadsDir, match));
});
