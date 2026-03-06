import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const accountSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    balance: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

// Optimistic concurrency — helps detect concurrent write conflicts
accountSchema.set('optimisticConcurrency', true);

export default model('Account', accountSchema);
