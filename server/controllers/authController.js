export function createAuthController(service, config) {
  const cookieOptions = {
    httpOnly: true,
    secure: config.production,
    sameSite: 'lax',
    path: '/api',
    maxAge: config.cookieMaxAge,
  };
  const respond = (result, reply) => {
    const { refreshToken, ...body } = result;
    reply.header('Cache-Control', 'no-store');
    reply.setCookie('refreshToken', refreshToken, cookieOptions);
    return body;
  };
  return {
    registration: async (request, reply) => {
      const result = await service.registration(request.body);
      reply.code(201);
      return respond(result, reply);
    },
    login: async (request, reply) =>
      respond(await service.login(request.body), reply),
    refresh: async (request, reply) => {
      try {
        return respond(
          await service.refresh(request.cookies.refreshToken),
          reply,
        );
      } catch (error) {
        if (error.statusCode === 401)
          reply.clearCookie('refreshToken', { path: '/api' });
        throw error;
      }
    },
    logout: async (request, reply) => {
      await service.logout(request.cookies.refreshToken);
      reply.clearCookie('refreshToken', { path: '/api' });
      return { message: 'Logged out' };
    },
  };
}
