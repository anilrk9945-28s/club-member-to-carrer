import mongoose from 'mongoose';
import { CLUB_CATEGORIES, SKILL_TAGS } from '../utils/constants.js';

const clubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, enum: CLUB_CATEGORIES, required: true, index: true },
    description: { type: String, required: true, trim: true },
    longDescription: { type: String, required: true, trim: true },
    tags: [{ type: String, enum: SKILL_TAGS, required: true }],
    headId: { type: String, required: true },
    headName: { type: String, required: true, trim: true },
    headEmail: { type: String, required: true, lowercase: true, trim: true },
    memberCount: { type: Number, default: 18, min: 0 },
    coverImage: { type: String },
    accentGradient: {
      type: String,
      default: 'from-[#0b8a78]/45 via-[#044e3b]/45 to-[#0284c7]/30',
    },
    meetingSchedule: { type: String, default: 'Thu · 5:30 PM – 7:30 PM' },
    location: { type: String, default: 'Student Activities Center' },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Club = mongoose.model('Club', clubSchema);
