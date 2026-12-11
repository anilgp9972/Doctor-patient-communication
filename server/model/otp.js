import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema(
  {
  email: { type: String, unique: true },
  hash: String,
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, expires: 0 }, // MongoDB deletes it later
  }
);

export default mongoose.model('otp', otpSchema);