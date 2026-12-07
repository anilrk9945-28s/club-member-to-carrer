import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    detail: { type: String, required: true, trim: true },
    timestamp: { type: String, default: 'Just now' },
    category: {
      type: String,
      enum: ['proof', 'recommendation', 'status', 'event'],
      required: true,
    },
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

export const Activity = mongoose.model('Activity', activitySchema);
