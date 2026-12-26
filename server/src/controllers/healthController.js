import mongoose from 'mongoose';
import { sendSuccess } from '../utils/apiResponse.js';

const dbStateLabels = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const getHealth = (_req, res) => {
  const readyState = mongoose.connection.readyState;

  return sendSuccess(res, 200, 'LConnect API is running.', {
    service: 'lconnect-api',
    phase: 1,
    uptimeSeconds: Math.floor(process.uptime()),
    database: dbStateLabels[readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
};
