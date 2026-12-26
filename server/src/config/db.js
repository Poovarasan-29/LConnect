
import mongoose from 'mongoose';
import { env } from './env.js';
import Like from '../models/Like.js';

const ensureReactionIndexes = async () => {
  const collection = Like.collection;
  const indexes = await collection.indexes();
  const legacyIndex = indexes.find((index) =>
    index.unique
    && Object.keys(index.key || {}).length === 2
    && index.key.user === 1
    && index.key.post === 1
  );

  // Earlier versions allowed only one reaction per learner and post. Removing this
  // index preserves all data and lets the reaction-specific unique index take over.
  if (legacyIndex) await collection.dropIndex(legacyIndex.name);
  await collection.createIndex({ user: 1, post: 1, reaction: 1 }, { unique: true });
};

export const connectDatabase = async () => {
  if (!env.mongoUri) {
    throw new Error(
      'MONGODB_URI is not configured in environment variables.'
    );
  }

  try {
    mongoose.set('strictQuery', true);

    const connection = await mongoose.connect(env.mongoUri, {
      autoIndex: !env.isProduction,
    });

    await ensureReactionIndexes();

    console.log(
      `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`
    );

    return connection;

  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

export const disconnectDatabase = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('MongoDB disconnected successfully.');
    }
  } catch (error) {
    console.error('MongoDB disconnection failed:', error.message);
    throw error;
  }
};
