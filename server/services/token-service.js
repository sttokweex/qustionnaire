import { createHash, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { loadConfig } from '../config.js';
import Token from '../models/token.js';

const hash = (token) => createHash('sha256').update(token).digest('hex');
export function generateTokens(user) {
  const config = loadConfig();
  const payload = { id: user.id, role: user.role, username: user.username };
  const accessToken = jwt.sign(payload, config.accessSecret, {
    expiresIn: '30m',
    algorithm: 'HS256',
  });
  const refreshToken = jwt.sign({ id: user.id }, config.refreshSecret, {
    expiresIn: '30d',
    algorithm: 'HS256',
    jwtid: randomUUID(),
  });
  return {
    accessToken,
    refreshToken,
    expirationTime: jwt.decode(accessToken).exp,
  };
}
export function validateAccessToken(token) {
  try {
    return jwt.verify(token, loadConfig().accessSecret, {
      algorithms: ['HS256'],
    });
  } catch {
    return null;
  }
}
export function validateRefreshToken(token) {
  try {
    return jwt.verify(token, loadConfig().refreshSecret, {
      algorithms: ['HS256'],
    });
  } catch {
    return null;
  }
}
export async function saveToken(userId, token, transaction) {
  await Token.upsert({ userId, refresh: hash(token) }, { transaction });
}
export async function removeToken(token) {
  if (token) await Token.destroy({ where: { refresh: hash(token) } });
}
export async function findToken(token, transaction) {
  return Token.findOne({
    where: { refresh: hash(token) },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
}
