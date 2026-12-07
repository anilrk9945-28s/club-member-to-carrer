import mongoose from 'mongoose';
import { SKILL_TAGS, USER_ROLES } from '../utils/constants.js';

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, required: true, default: 'student', index: true },
    year: { type: String, trim: true },
    department: { type: String, trim: true, default: 'Computer Science & Engineering' },
    college: { type: String, trim: true, default: 'Pacific Institute of Technology' },
    bio: { type: String, trim: true, default: '' },
    avatarInitials: { type: String, required: true, default: 'CC' },
    avatarAccent: { type: String, default: 'from-[#0b8a78] to-[#0284c7]' },
    avatarUrl: { type: String },
    skills: [{ type: String, enum: SKILL_TAGS }],
    interests: [{ type: String, enum: SKILL_TAGS }],
    managedClubId: { type: String },
    reviewedStudentIds: [{ type: String }],
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);
