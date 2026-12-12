import dotenv from 'dotenv';

dotenv.config({ path: new URL('.env.local', import.meta.url) });

export function loadConfig(env = process.env) {
  const required = (key) => {
    if (!env[key]) throw new Error(`Missing environment variable: ${key}`);
    return env[key];
  };
  const accessSecret = required('JWT_ACCESS_SECRET');
  const refreshSecret = required('JWT_REFRESH_SECRET');
  if (
    accessSecret.length < 32 ||
    refreshSecret.length < 32 ||
    accessSecret === refreshSecret
  ) {
    throw new Error(
      'JWT secrets must be distinct and at least 32 characters long',
    );
  }
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error('Invalid PORT');
  return {
    databaseUrl: required('DATABASE_URL'),
    accessSecret,
    refreshSecret,
    port,
    origin: env.CLIENT_ORIGIN || 'http://localhost:5173',
    production: env.NODE_ENV === 'production',
    cookieMaxAge: 30 * 24 * 60 * 60,
  };
}
