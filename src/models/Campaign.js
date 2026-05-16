import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tiktokUrl: { type: String, required: true },
    tiktokHandle: { type: String, required: true },
    coinsSpent: { type: Number, required: true, min: 1 },
    remaining: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active', index: true },
  },
  { timestamps: true }
);

campaignSchema.index({ status: 1, remaining: 1 });

export const Campaign = mongoose.model('Campaign', campaignSchema);
