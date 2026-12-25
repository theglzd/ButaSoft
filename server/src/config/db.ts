import mongoose from 'mongoose';
import { env, isProd } from './env.js';

export async function connectDb(uri = env.MONGODB_URI) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { autoIndex: !isProd, serverSelectionTimeoutMS: 8000 });
  // In production, indexes are synchronised explicitly so a failed build is visible in the log.
  if (isProd) await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));
}
export const disconnectDb = () => mongoose.disconnect();
