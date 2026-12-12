import test from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../app.js';
import ApiError from '../exceptions/api-error.js';

const config = {
  origin: 'http://localhost:5173',
  production: true,
  cookieMaxAge: 2592000,
};
const result = {
  accessToken: 'access',
  refreshToken: 'refresh-secret',
  user: { id: 1, role: 'user', username: 'test' },
};
function makeApp(t) {
  const calls = [];
  const service = new Proxy(
    {},
    {
      get:
        (_, method) =>
        async (...args) => {
          calls.push({ method, args });
          return {};
        },
    },
  );
  const app = buildApp({
    config,
    services: {
      auth: {
        authenticate: async (token) => {
          if (!['user', 'admin'].includes(token))
            throw ApiError.UnauthorizedError();
          return { id: 1, role: token };
        },
        registration: async () => result,
        login: async () => result,
        refresh: async () => result,
        logout: async () => {},
      },
      themes: service,
      surveys: service,
      results: service,
    },
  });
  t.after(() => app.close());
  return { app, calls };
}
test('all mutations enforce server-side roles', async (t) => {
  const { app, calls } = makeApp(t);
  for (const [url, payload] of [
    ['/addSurveyTheme', { title: 'Theme' }],
    [
      '/addSurvey',
      {
        themeId: 1,
        title: 'Survey',
        hidden: false,
        questions: [{ questionText: 'Question', answerType: 'open' }],
      },
    ],
    ['/setVisibility', { surveyId: 1, hidden: true }],
  ]) {
    assert.equal(
      (await app.inject({ method: 'POST', url: '/api' + url, payload }))
        .statusCode,
      401,
    );
    assert.equal(
      (
        await app.inject({
          method: 'POST',
          url: '/api' + url,
          payload,
          headers: { authorization: 'Bearer user' },
        })
      ).statusCode,
      403,
    );
    assert.equal(calls.length, 0);
  }
  assert.equal(
    (
      await app.inject({
        method: 'POST',
        url: '/api/addSurveyTheme',
        payload: { title: 'Theme' },
        headers: { authorization: 'Bearer admin' },
      })
    ).statusCode,
    201,
  );
});
test('rejects forged user identity and malformed answers', async (t) => {
  const { app, calls } = makeApp(t);
  const payload = { surveyId: 1, answers: [{ questionId: 2, values: ['a'] }] };
  const headers = { authorization: 'Bearer user' };
  assert.equal(
    (
      await app.inject({
        method: 'POST',
        url: '/api/endSurvey',
        headers,
        payload: { ...payload, userId: 42 },
      })
    ).statusCode,
    400,
  );
  assert.equal(calls.length, 0);
  assert.equal(
    (
      await app.inject({
        method: 'POST',
        url: '/api/endSurvey',
        headers,
        payload,
      })
    ).statusCode,
    200,
  );
  assert.deepEqual(calls[0].args[1], { id: 1, role: 'user' });
  assert.equal(
    (
      await app.inject({
        method: 'POST',
        url: '/api/survey',
        headers,
        payload: { surveyId: '1' },
      })
    ).statusCode,
    400,
  );
});
test('refresh token is only in a secure cookie with a 30-day lifetime', async (t) => {
  const { app } = makeApp(t);
  const response = await app.inject({
    method: 'POST',
    url: '/api/login',
    payload: { username: 'test', password: 'password' },
  });
  assert.equal(response.statusCode, 200);
  assert.equal(response.json().refreshToken, undefined);
  assert.match(response.headers['set-cookie'], /HttpOnly/);
  assert.match(response.headers['set-cookie'], /Secure/);
  assert.match(response.headers['set-cookie'], /Max-Age=2592000/);
  assert.match(response.headers['set-cookie'], /Path=\/api/);
  assert.match(response.headers['set-cookie'], /SameSite=Lax/);
});
test('rejects requests from an untrusted browser origin', async (t) => {
  const { app } = makeApp(t);
  const response = await app.inject({
    method: 'POST',
    url: '/api/refresh',
    headers: { origin: 'https://other.example' },
  });
  assert.equal(response.statusCode, 403);
});
test('unauthenticated reads and invalid bearer tokens return 401', async (t) => {
  const { app } = makeApp(t);
  for (const authorization of ['', 'Basic foo', 'Bearer invalid']) {
    const response = await app.inject({
      url: '/api/surveyThemes',
      headers: { authorization },
    });
    assert.equal(response.statusCode, 401);
  }
});
