import ApiError from '../exceptions/api-error.js';

export const authenticate = (authService) => async (request) => {
  const match = /^Bearer ([^ ]+)$/.exec(request.headers.authorization || '');
  if (!match) throw ApiError.UnauthorizedError();
  request.user = await authService.authenticate(match[1]);
};
export const requireAdmin = async (request) => {
  if (request.user?.role !== 'admin') throw ApiError.Forbidden();
};
