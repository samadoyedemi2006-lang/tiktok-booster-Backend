import { z } from 'zod';
import { Campaign } from '../models/Campaign.js';
import { Impression } from '../models/Impression.js';
import { Transaction } from '../models/Transaction.js';
import { User } from '../models/User.js';

export const getBalance = async (req, res) => {
  res.json({ coins: req.user.coins });
};

export const getStats = async (req, res) => {
  const userId = req.user._id;
  const [activeCampaigns, totalServed, recentTx] = await Promise.all([
    Campaign.countDocuments({ userId, status: 'active' }),
    Impression.countDocuments({ viewerUserId: userId, status: 'completed' }),
    Transaction.find({ userId }).sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  // Sum of remaining visibility across user's active campaigns
  const remainingAgg = await Campaign.aggregate([
    { $match: { userId, status: 'active' } },
    { $group: { _id: null, total: { $sum: '$remaining' } } },
  ]);
  res.json({
    coins: req.user.coins,
    activeCampaigns,
    remainingVisibility: remainingAgg[0]?.total || 0,
    totalTasksServed: totalServed,
    recentActivity: recentTx,
  });
};

export const updateProfileSchema = z.object({
  username: z.string().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/).optional(),
  tiktokHandle: z.string().regex(/^[A-Za-z0-9._]{2,24}$/).optional().nullable(),
});

export const updateProfile = async (req, res) => {
  const update = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
  res.json({ user: user.toSafeJSON() });
};
