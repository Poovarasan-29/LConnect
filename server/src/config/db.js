
import mongoose from 'mongoose';
import { env } from './env.js';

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
