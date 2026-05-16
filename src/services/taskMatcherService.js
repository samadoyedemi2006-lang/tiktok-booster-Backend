import { Campaign } from '../models/Campaign.js';
import { Impression } from '../models/Impression.js';

/**
 * Atomically find the next valid task for a viewer and serve it.
 * Guarantees:
 *  - never the viewer's own campaign
 *  - never a campaign already shown to this viewer
 *  - never an expired campaign
 *  - never over-serves (atomic $inc with remaining > 0 guard)
 */
export const getNextTaskForUser = async (viewerUserId) => {
  // Get IDs of campaigns this viewer has already seen
  const seen = await Impression.find({ viewerUserId }).distinct('campaignId');

  // Try a few candidates in case of races
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = await Campaign.findOne({
      status: 'active',
      remaining: { $gt: 0 },
      userId: { $ne: viewerUserId },
      _id: { $nin: seen },
    })
      .sort({ createdAt: 1 })
      .lean();

    if (!candidate) return null;

    // Atomic decrement — only succeeds if still active with remaining > 0
    const updated = await Campaign.findOneAndUpdate(
      { _id: candidate._id, status: 'active', remaining: { $gt: 0 } },
      { $inc: { remaining: -1 } },
      { new: true }
    );
    if (!updated) continue;

    // Auto-expire on zero
    if (updated.remaining <= 0) {
      updated.status = 'expired';
      await updated.save();
    }

    // Record impression — unique index prevents repeats
    try {
      await Impression.create({
        campaignId: updated._id,
        viewerUserId,
        status: 'shown',
      });
    } catch (e) {
      if (e?.code === 11000) {
        // Already shown (race) — refund the decrement and try again
        await Campaign.updateOne(
          { _id: updated._id },
          { $inc: { remaining: 1 }, $set: { status: 'active' } }
        );
        continue;
      }
      throw e;
    }

    return {
      campaignId: updated._id,
      tiktokUrl: updated.tiktokUrl,
      tiktokHandle: updated.tiktokHandle,
      remaining: updated.remaining,
    };
  }

  return null;
};

export const completeTask = async ({ campaignId, viewerUserId }) => {
  const imp = await Impression.findOneAndUpdate(
    { campaignId, viewerUserId, status: 'shown' },
    { $set: { status: 'completed', completedAt: new Date() } },
    { new: true }
  );
  return imp;
};
