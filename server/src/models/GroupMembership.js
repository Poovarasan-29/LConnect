import mongoose from 'mongoose';

const groupMembershipSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ['member', 'moderator', 'admin'],
      default: 'member',
    },
    status: {
      type: String,
      enum: ['active', 'pending', 'rejected'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate memberships at the MongoDB database level.
groupMembershipSchema.index({ group: 1, user: 1 }, { unique: true });

const GroupMembership = mongoose.model('GroupMembership', groupMembershipSchema);

export default GroupMembership;
