import mongoose from 'mongoose';

const positionInterestSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, index: true },
    clubId: { type: String, required: true, index: true },
    positionId: { type: String, required: true, index: true },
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

positionInterestSchema.index({ studentId: 1, positionId: 1 }, { unique: true });

export const PositionInterest = mongoose.model('PositionInterest', positionInterestSchema);
