import { buildApp } from './app.js';
import { loadConfig } from './config.js';
import sequelize from './db/connection.js';
import auth from './services/auth-service.js';
import themes from './services/theme-service.js';
import surveys from './services/survey-service.js';
import results from './services/result-service.js';

const config = loadConfig();
const app = buildApp({
  config,
  services: { auth, themes, surveys, results },
  logger: true,
});
app.addHook('onClose', async () => sequelize.close());
for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, async () => {
    await app.close();
  });
try {
  await sequelize.authenticate();
  await app.listen({ port: config.port, host: '0.0.0.0' });
} catch (error) {
  app.log.error(error);
  await app.close();
  process.exitCode = 1;
}
