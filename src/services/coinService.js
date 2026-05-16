import { User } from '../models/User.js';
import { Transaction } from '../models/Transaction.js';
import { ApiError } from '../middleware/errorHandler.js';

export const creditCoins = async ({ userId, coins, type, amountNGN = 0, paystackRef = null, meta = {} }) => {
  const updated = await User.findByIdAndUpdate(
    userId,
    { $inc: { coins } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, 'User not found');
  await Transaction.create({
    userId, type, coins, amountNGN, paystackRef, status: 'success', meta,
  });
  return updated;
};

export const debitCoins = async ({ userId, coins, type = 'spend', meta = {} }) => {
  // Atomic: only decrement if balance is sufficient
  const updated = await User.findOneAndUpdate(
    { _id: userId, coins: { $gte: coins } },
    { $inc: { coins: -coins } },
    { new: true }
  );
  if (!updated) throw new ApiError(400, 'Insufficient coins');
  await Transaction.create({ userId, type, coins: -coins, status: 'success', meta });
  return updated;
};
