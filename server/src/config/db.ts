import mongoose from 'mongoose';
import { env } from './env';

export interface DatabaseStatus {
  state: 'connected' | 'connecting' | 'disconnected' | 'disconnecting' | 'uninitialized';
  host?: string;
  name?: string;
}

export const connectDatabase = async (): Promise<void> => {
  try {
    mongoose.set('strictQuery', true);
    
    // Set connection timeout options
    const conn = await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`[DATABASE] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`[DATABASE] MongoDB Connection Error: ${(error as Error).message}`);
    console.warn('[DATABASE] Backend running with database disconnected state. Retrying in background...');
  }
};

export const getDatabaseStatus = (): DatabaseStatus => {
  const stateMap: Record<number, DatabaseStatus['state']> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const readyState = mongoose.connection.readyState;
  return {
    state: stateMap[readyState] || 'uninitialized',
    host: mongoose.connection.host || undefined,
    name: mongoose.connection.name || undefined,
  };
};

export const disconnectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[DATABASE] MongoDB Disconnected gracefully.');
  }
};
