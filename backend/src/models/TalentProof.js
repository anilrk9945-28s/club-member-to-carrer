import mongoose from 'mongoose';
import { PROOF_TYPES, SKILL_TAGS, VERIFICATION_STATUSES } from '../utils/constants.js';

const talentProofSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    type: { type: String, enum: PROOF_TYPES, required: true },
    title: { type: String, required: true, trim: true },
    skillTag: { type: String, enum: SKILL_TAGS, required: true, index: true },
    organization: { type: String, trim: true },
    description: { type: String, trim: true },
    fileName: { type: String, required: true },
    storedFileName: { type: String, select: false },
    fileUrl: { type: String },
    fileMime: { type: String },
    fileSize: { type: Number },
    uploadedAt: { type: String, required: true },
    status: { type: String, enum: VERIFICATION_STATUSES, default: 'pending', index: true },
    reviewedBy: { type: String },
    reviewedAt: { type: Date },
    rejectionReason: { type: String, trim: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret._id;
        delete ret.__v;
        delete ret.storedFileName;
        return ret;
      },
    },
  }
);

export const TalentProof = mongoose.model('TalentProof', talentProofSchema);
