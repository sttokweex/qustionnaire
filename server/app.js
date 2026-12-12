import fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import routes from './router/routes.js';
import ApiError from './exceptions/api-error.js';

export function buildApp({ services, config, logger = false }) {
  const app = fastify({
    logger,
    bodyLimit: 1024 * 1024,
    ajv: { customOptions: { removeAdditional: false, coerceTypes: false } },
  });
  app.register(cors, { origin: config.origin, credentials: true });
  app.register(cookie);
  app.addHook('onRequest', async (request, reply) => {
    reply.header('Cache-Control', 'no-store');
    if (request.headers.origin && request.headers.origin !== config.origin)
      throw ApiError.Forbidden('Origin not allowed');
  });
  app.setErrorHandler((error, request, reply) => {
    let status = error.statusCode || 500;
    let message = error.message;
    if (error.name === 'SequelizeUniqueConstraintError') {
      status = 409;
      message = 'Record already exists';
    }
    if (
      error.name === 'SequelizeValidationError' ||
      error.name === 'SequelizeForeignKeyConstraintError'
    ) {
      status = 400;
      message = 'Invalid data';
    }
    if (status >= 500) {
      request.log.error(error);
      message = 'Internal server error';
    }
    reply.code(status).send({ message });
  });
  app.get('/health', async () => ({ status: 'ok' }));
  app.register(routes, { prefix: '/api', services, config });
  return app;
}
