import mongoose from 'mongoose';
import { EVENT_TYPES, SKILL_TAGS } from '../utils/constants.js';

const campusEventSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    skillTag: { type: String, enum: SKILL_TAGS, required: true, index: true },
    eventType: { type: String, enum: EVENT_TYPES, required: true, index: true },
    date: { type: String, required: true },
    deadline: { type: String, required: true },
    mode: { type: String, enum: ['Online', 'Offline'], default: 'Offline' },
    location: { type: String, default: 'Main Campus Auditorium' },
    registrationUrl: { type: String, default: '#register-event' },
    bannerImage: { type: String },
    accentGradient: { type: String, default: 'from-[#0b8a78]/45 to-[#0284c7]/35' },
    organizer: { type: String, default: 'Office of Student Affairs' },
    registeredUserIds: [{ type: String }],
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

export const CampusEvent = mongoose.model('CampusEvent', campusEventSchema);
