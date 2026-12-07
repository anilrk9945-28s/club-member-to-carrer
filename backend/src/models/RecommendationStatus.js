import mongoose from 'mongoose';
import { RECOMMENDATION_STATUSES } from '../utils/constants.js';

const recommendationStatusSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, index: true },
    clubId: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: RECOMMENDATION_STATUSES,
      default: 'recommended',
      required: true,
    },
    updatedBy: { type: String },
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

recommendationStatusSchema.index({ studentId: 1, clubId: 1 }, { unique: true });

export const RecommendationStatusModel = mongoose.model(
  'RecommendationStatus',
  recommendationStatusSchema
);
