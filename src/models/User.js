import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    coins: { type: Number, default: 0, min: 0 },
    tiktokHandle: { type: String, default: null },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    email: this.email,
    username: this.username,
    coins: this.coins,
    tiktokHandle: this.tiktokHandle,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
