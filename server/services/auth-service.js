import bcrypt from 'bcrypt';
import User from '../models/user.js';
import sequelize from '../db/connection.js';
import ApiError from '../exceptions/api-error.js';
import * as tokens from './token-service.js';

const publicUser = ({ id, username, role }) => ({ id, username, role });
async function createSession(user, transaction) {
  const pair = tokens.generateTokens(user);
  await tokens.saveToken(user.id, pair.refreshToken, transaction);
  return { ...pair, user: publicUser(user) };
}
export default {
  async registration({ username, password }) {
    if (Buffer.byteLength(password, 'utf8') > 72)
      throw ApiError.BadRequest('Password must be at most 72 UTF-8 bytes');
    const passwordHash = await bcrypt.hash(password, 12);
    return sequelize.transaction(async (transaction) => {
      const user = await User.create(
        { username, password: passwordHash, role: 'user' },
        { transaction },
      );
      return createSession(user, transaction);
    });
  },
  async login({ username, password }) {
    if (Buffer.byteLength(password, 'utf8') > 72)
      throw ApiError.UnauthorizedError('Invalid username or password');
    const user = await User.findOne({ where: { username } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw ApiError.UnauthorizedError('Invalid username or password');
    }
    return createSession(user);
  },
  async refresh(refreshToken) {
    const payload = tokens.validateRefreshToken(refreshToken);
    if (!payload) throw ApiError.UnauthorizedError();
    return sequelize.transaction(async (transaction) => {
      const stored = await tokens.findToken(refreshToken, transaction);
      if (!stored || stored.userId !== payload.id)
        throw ApiError.UnauthorizedError();
      const user = await User.findByPk(payload.id, { transaction });
      if (!user) throw ApiError.UnauthorizedError();
      return createSession(user, transaction);
    });
  },
  async logout(token) {
    await tokens.removeToken(token);
  },
  async authenticate(token) {
    const payload = tokens.validateAccessToken(token);
    if (!payload || !Number.isInteger(payload.id))
      throw ApiError.UnauthorizedError();
    const user = await User.findByPk(payload.id);
    if (!user) throw ApiError.UnauthorizedError();
    return publicUser(user);
  },
};
