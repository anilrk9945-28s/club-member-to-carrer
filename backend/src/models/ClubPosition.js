import mongoose from 'mongoose';
import { POSITION_STATUSES } from '../utils/constants.js';

const clubPositionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    clubId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    status: { type: String, enum: POSITION_STATUSES, default: 'open', index: true },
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

export const ClubPosition = mongoose.model('ClubPosition', clubPositionSchema);
