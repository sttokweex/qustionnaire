import { createAuthController } from '../controllers/authController.js';
import { createSurveyController } from '../controllers/surveyController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { schemas } from './schemas.js';

export default async function routes(app, { services, config }) {
  const auth = createAuthController(services.auth, config);
  const surveys = createSurveyController(services);
  const signedIn = authenticate(services.auth);
  const route = (url, handler, body, admin = false) =>
    app.post(
      url,
      {
        preHandler: admin ? [signedIn, requireAdmin] : [signedIn],
        schema: { body },
      },
      handler,
    );
  app.post(
    '/registration',
    { schema: { body: schemas.registration } },
    auth.registration,
  );
  app.post('/login', { schema: { body: schemas.login } }, auth.login);
  app.post('/refresh', auth.refresh);
  app.post('/logout', auth.logout);
  app.get('/surveyThemes', { preHandler: signedIn }, surveys.getThemes);
  route('/surveys', surveys.getSurveys, schemas.themeId);
  route('/survey', surveys.getQuestions, schemas.surveyId);
  route('/addSurveyTheme', surveys.addTheme, schemas.theme, true);
  route('/addSurvey', surveys.addSurvey, schemas.survey, true);
  route('/endSurvey', surveys.submitSurvey, schemas.submission);
  route('/setVisibility', surveys.setVisibility, schemas.visibility, true);
}
