import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["purchase", "spend", "signup_bonus", "refund"],
      required: true,
    },
    coins: { type: Number, required: true },
    amountNGN: { type: Number, default: 0 },
    paystackRef: { type: String, default: null, index: true, sparse: true },
    status: { type: String, enum: ["pending", "success", "failed"], default: "success" },
    meta: { type: Object, default: {} },
  },
  { timestamps: true },
);

export const Transaction = mongoose.model("Transaction", transactionSchema);
