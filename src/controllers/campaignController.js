import { z } from 'zod';
import { Campaign } from '../models/Campaign.js';
import { parseTikTok } from '../utils/tiktokUrl.js';
import { ApiError } from '../middleware/errorHandler.js';
import { debitCoins, creditCoins } from '../services/coinService.js';

export const createCampaignSchema = z.object({
  tiktokUrl: z.string().min(3).max(255),
  coins: z.number().int().min(1).max(100000),
});

export const createCampaign = async (req, res) => {
  const { tiktokUrl, coins } = req.body;
  const parsed = parseTikTok(tiktokUrl);
  if (!parsed) throw new ApiError(400, 'Invalid TikTok URL');

  // Atomic deduction
  await debitCoins({
    userId: req.user._id,
    coins,
    type: 'spend',
    meta: { tiktokHandle: parsed.handle },
  });

  const campaign = await Campaign.create({
    userId: req.user._id,
    tiktokUrl: parsed.url,
    tiktokHandle: parsed.handle,
    coinsSpent: coins,
    remaining: coins,
    status: 'active',
  });

  res.status(201).json({ campaign });
};

export const myCampaigns = async (req, res) => {
  const list = await Campaign.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .lean();
  res.json({ campaigns: list });
};

export const cancelCampaign = async (req, res) => {
  const campaign = await Campaign.findOne({ _id: req.params.id, userId: req.user._id });
  if (!campaign) throw new ApiError(404, 'Campaign not found');
  if (campaign.status !== 'active') throw new ApiError(400, 'Campaign not active');

  const refund = campaign.remaining;
  campaign.status = 'cancelled';
  campaign.remaining = 0;
  await campaign.save();

  if (refund > 0) {
    await creditCoins({
      userId: req.user._id,
      coins: refund,
      type: 'refund',
      meta: { campaignId: campaign._id.toString() },
    });
  }
  res.json({ campaign, refunded: refund });
};
