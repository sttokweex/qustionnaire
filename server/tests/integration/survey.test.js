import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const url = process.env.TEST_DATABASE_URL;
if (!url || !new URL(url).pathname.endsWith('_test'))
  throw new Error(
    'Set TEST_DATABASE_URL to a disposable database whose name ends in _test',
  );
process.env.DATABASE_URL = url;
process.env.JWT_ACCESS_SECRET = randomBytes(32).toString('hex');
process.env.JWT_REFRESH_SECRET = randomBytes(32).toString('hex');
const { default: db } = await import('../../db/connection.js');
const { migrate } = await import('../../db/migrate.js');
const { buildApp } = await import('../../app.js');
const { loadConfig } = await import('../../config.js');
const { default: auth } = await import('../../services/auth-service.js');
const { default: themes } = await import('../../services/theme-service.js');
const { default: surveys } = await import('../../services/survey-service.js');
const { default: results } = await import('../../services/result-service.js');
const { default: User } = await import('../../models/user.js');
const { default: UserAnswers } = await import('../../models/userAnswers.js');
const { default: EndedSurveys } = await import('../../models/endedSurveys.js');
const { default: AnswerStats } = await import('../../models/answerStats.js');
const { default: SurveyQuestions } =
  await import('../../models/surveyQuestions.js');
const { default: Survey } = await import('../../models/survey.js');

test('database-backed auth, migrations, survey access and atomic submission', async (t) => {
  const app = buildApp({
    config: loadConfig(),
    services: { auth, themes, surveys, results },
  });
  t.after(async () => {
    await app.close();
    await db.close();
  });
  await migrate();
  await migrate();
  const suffix = Date.now();
  const request = (path, payload, token, cookie) =>
    app.inject({
      method: 'POST',
      url: '/api' + path,
      payload,
      headers: {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...(cookie ? { cookie } : {}),
      },
    });
  const registration = await request('/registration', {
    username: `admin_${suffix}`,
    password: 'valid-password',
  });
  assert.equal(registration.statusCode, 201, registration.body);
  const user = registration.json();
  assert.equal(user.user.role, 'user');
  const exactAdmin = await auth.registration({
    username: `admin`,
    password: 'valid-password',
  });
  assert.equal(exactAdmin.user.role, 'user');
  await db.query('DELETE FROM tokens WHERE "userId" = $1', {
    bind: [exactAdmin.user.id],
  });
  await User.destroy({ where: { id: exactAdmin.user.id } });
  const other = await auth.registration({
    username: `other_${suffix}`,
    password: 'valid-password',
  });
  await User.update({ role: 'admin' }, { where: { id: user.user.id } });
  const login = await request('/login', {
    username: `admin_${suffix}`,
    password: 'valid-password',
  });
  const adminToken = login.json().accessToken;
  const oldCookie = login.headers['set-cookie'].split(';')[0];
  const refresh = await request('/refresh', undefined, undefined, oldCookie);
  assert.equal(refresh.statusCode, 200, refresh.body);
  assert.equal(
    (await request('/refresh', undefined, undefined, oldCookie)).statusCode,
    401,
  );
  const cookie = refresh.headers['set-cookie'].split(';')[0];
  const theme = (
    await request('/addSurveyTheme', { title: `Theme ${suffix}` }, adminToken)
  ).json();
  const theme2 = (
    await request('/addSurveyTheme', { title: `Other ${suffix}` }, adminToken)
  ).json();
  const input = {
    themeId: theme.id,
    title: 'Same title',
    hidden: true,
    questions: [
      {
        questionText: 'Choose',
        answerType: 'multiple',
        answerOptions: ['A, B', 'C'],
      },
      { questionText: 'Explain', answerType: 'open', answerOptions: [] },
    ],
  };
  const create = await request('/addSurvey', input, adminToken);
  assert.equal(create.statusCode, 201, create.body);
  const survey = create.json();
  const second = await request(
    '/addSurvey',
    { ...input, themeId: theme2.id },
    adminToken,
  );
  assert.equal(second.statusCode, 201);
  assert.notEqual(second.json().id, survey.id);
  assert.equal(
    (await request('/addSurvey', input, adminToken)).statusCode,
    409,
  );
  assert.equal(
    (await request('/survey', { surveyId: survey.id }, other.accessToken))
      .statusCode,
    404,
  );
  assert.equal(
    (
      await request(
        '/setVisibility',
        { surveyId: survey.id, hidden: false },
        other.accessToken,
      )
    ).statusCode,
    403,
  );
  assert.equal(
    (
      await request(
        '/setVisibility',
        { surveyId: survey.id, hidden: false },
        adminToken,
      )
    ).statusCode,
    200,
  );
  const details = (
    await request('/survey', { surveyId: survey.id }, other.accessToken)
  ).json();
  assert.equal(details.survey.themeId, theme.id);
  const [choice, open] = details.questions;
  const submission = {
    surveyId: survey.id,
    answers: [
      { questionId: choice.id, values: ['A, B', 'C'] },
      { questionId: open.id, values: ['Text, with a comma'] },
    ],
  };
  assert.equal(
    (
      await request(
        '/endSurvey',
        { ...submission, userId: user.user.id },
        other.accessToken,
      )
    ).statusCode,
    400,
  );
  assert.equal(
    (
      await request(
        '/endSurvey',
        {
          ...submission,
          answers: [
            { questionId: choice.id, values: ['invalid'] },
            submission.answers[1],
          ],
        },
        other.accessToken,
      )
    ).statusCode,
    400,
  );
  assert.equal(await EndedSurveys.count({ where: { surveyId: survey.id } }), 0);
  await t.test(
    'failure after writing some answers rolls back all writes',
    async () => {
      UserAnswers.addHook('beforeCreate', 'test-failure', (answer) => {
        if (answer.questionId === open.id) throw new Error('Injected failure');
      });
      try {
        assert.equal(
          (await request('/endSurvey', submission, other.accessToken))
            .statusCode,
          500,
        );
        assert.equal(
          await UserAnswers.count({ where: { surveyId: survey.id } }),
          0,
        );
        assert.equal(
          await AnswerStats.count({ where: { surveyId: survey.id } }),
          0,
        );
        assert.equal(
          await EndedSurveys.count({ where: { surveyId: survey.id } }),
          0,
        );
      } finally {
        UserAnswers.removeHook('beforeCreate', 'test-failure');
      }
    },
  );
  await t.test(
    'survey creation rolls back if question creation fails',
    async () => {
      SurveyQuestions.addHook('beforeCreate', 'test-failure', () => {
        throw new Error('Injected failure');
      });
      try {
        assert.equal(
          (
            await request(
              '/addSurvey',
              { ...input, title: 'Rollback' },
              adminToken,
            )
          ).statusCode,
          500,
        );
        assert.equal(
          await Survey.count({
            where: { themeId: theme.id, title: 'Rollback' },
          }),
          0,
        );
      } finally {
        SurveyQuestions.removeHook('beforeCreate', 'test-failure');
      }
    },
  );
  const simultaneous = await Promise.all([
    request('/endSurvey', submission, other.accessToken),
    request('/endSurvey', submission, other.accessToken),
  ]);
  assert.deepEqual(
    simultaneous.map((response) => response.statusCode).sort(),
    [200, 409],
  );
  await request('/endSurvey', submission, adminToken);
  const stats = await AnswerStats.findAll({ where: { surveyId: survey.id } });
  assert.equal(stats.length, 3);
  assert.ok(stats.every((stat) => stat.count === 2));
  assert.ok(stats.some((stat) => stat.answerText === 'Text, with a comma'));
  const list = (
    await request('/surveys', { themeId: theme.id }, other.accessToken)
  ).json();
  assert.equal(list[0].isCompleted, true);
  const stored = await UserAnswers.findAll({
    where: { surveyId: survey.id, userId: other.user.id },
  });
  assert.equal(stored.length, 3);
  await request('/logout', undefined, undefined, cookie);
  assert.equal(
    (await request('/refresh', undefined, undefined, cookie)).statusCode,
    401,
  );
});
