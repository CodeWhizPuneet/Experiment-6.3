import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI must be defined in environment');
  }

  await mongoose.connect(uri);
  console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  console.log('MongoDB disconnected');
}

// Export mongoose instance so services can start sessions
export { mongoose };
