import mongoose from 'mongoose';
import { NOTIFICATION_TYPES } from '../utils/constants.js';

const notificationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    createdAt: { type: String, default: 'Just now' },
    isRead: { type: Boolean, default: false, index: true },
    targetPage: { type: String, required: true },
    targetId: { type: String },
  },
  {
    timestamps: { createdAt: 'createdTimestamp', updatedAt: 'updatedTimestamp' },
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Notification = mongoose.model('Notification', notificationSchema);
