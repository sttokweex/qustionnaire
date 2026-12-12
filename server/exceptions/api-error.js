export default class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
  static UnauthorizedError(message = 'Authentication required') {
    return new ApiError(401, message);
  }
  static BadRequest(message) {
    return new ApiError(400, message);
  }
  static NotFound(message) {
    return new ApiError(404, message);
  }
  static Forbidden(message = 'Access denied') {
    return new ApiError(403, message);
  }
  static Conflict(message) {
    return new ApiError(409, message);
  }
}
