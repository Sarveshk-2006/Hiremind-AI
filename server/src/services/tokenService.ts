import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { IUser } from '../models/User';
import { Token, TokenType } from '../models/Token';
import { generateCryptoToken, hashCryptoToken } from '../utils/password';
import mongoose from 'mongoose';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

export function signAccessToken(user: IUser): string {
  const payload: TokenPayload = {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export function signRefreshToken(user: IUser): string {
  const payload: TokenPayload = {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtAccessSecret) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, env.jwtRefreshSecret) as TokenPayload;
}

export async function createDatabaseToken(
  userId: mongoose.Types.ObjectId,
  type: TokenType,
  expiresInMinutes: number = 60
): Promise<string> {
  const rawToken = generateCryptoToken();
  const tokenHash = hashCryptoToken(rawToken);
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);

  // Invalidate any existing unused tokens of the same type for this user
  await Token.deleteMany({ userId, type });

  await Token.create({
    userId,
    type,
    tokenHash,
    expiresAt,
  });

  return rawToken;
}

export async function verifyAndConsumeDatabaseToken(
  rawToken: string,
  type: TokenType
): Promise<mongoose.Types.ObjectId | null> {
  const tokenHash = hashCryptoToken(rawToken);

  const tokenRecord = await Token.findOne({
    tokenHash,
    type,
    expiresAt: { $gt: new Date() },
    usedAt: { $exists: false },
  });

  if (!tokenRecord) {
    return null;
  }

  // Mark token as used
  tokenRecord.usedAt = new Date();
  await tokenRecord.save();

  return tokenRecord.userId;
}
