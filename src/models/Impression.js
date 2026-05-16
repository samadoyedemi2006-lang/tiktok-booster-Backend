import mongoose from 'mongoose';

const impressionSchema = new mongoose.Schema(
  {
    campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
    viewerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['shown', 'completed'], default: 'shown' },
    shownAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Guarantee a campaign is never shown to the same viewer twice
impressionSchema.index({ campaignId: 1, viewerUserId: 1 }, { unique: true });

export const Impression = mongoose.model('Impression', impressionSchema);
