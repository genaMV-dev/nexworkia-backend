import { Schema, model } from 'mongoose';

const interactionSchema = new Schema(
  {
    senderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiverId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      default: null,
      required: function () {
        return this.type === 'application';
      },
    },
    type: {
      type: String,
      enum: ['application', 'invitation'],
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

interactionSchema.index({ receiverId: 1, createdAt: -1 });
interactionSchema.index({ senderId: 1, createdAt: -1 });

interactionSchema.index(
  { senderId: 1, jobId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      type: 'application',
    },
  },
);

export const Interaction = model('Interaction', interactionSchema);