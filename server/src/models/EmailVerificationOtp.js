import mongoose from 'mongoose';

const emailVerificationOtpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    otpHash: {
      type: String,
      required: true,
      select: false,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

// Expired verification challenges are removed automatically by MongoDB.
emailVerificationOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const EmailVerificationOtp = mongoose.model('EmailVerificationOtp', emailVerificationOtpSchema);

export default EmailVerificationOtp;
