import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAnswers } from '../services/validate-answers.js';
import { loadConfig } from '../config.js';

const questions = [
  { id: 1, answerType: 'open' },
  { id: 2, answerType: 'multiple' },
];
const options = [
  { questionId: 2, answerText: 'A, B' },
  { questionId: 2, answerText: 'C' },
];
const valid = [
  { questionId: 1, values: ['Text, with a comma'] },
  { questionId: 2, values: ['A, B', 'C'] },
];
test('preserves commas and checks options against their own question', () => {
  assert.deepEqual(validateAnswers(questions, options, valid), valid);
  assert.throws(
    () =>
      validateAnswers(questions, options, [
        { questionId: 1, values: ['ok'] },
        { questionId: 2, values: ['wrong'] },
      ]),
    { statusCode: 400 },
  );
});
test('rejects missing, duplicate, foreign and blank answers', () => {
  for (const answers of [
    [],
    [valid[0], valid[0]],
    [valid[0], { questionId: 3, values: ['C'] }],
    [{ questionId: 1, values: ['  '] }, valid[1]],
    [valid[0], { questionId: 2, values: ['C', 'C'] }],
  ]) {
    assert.throws(() => validateAnswers(questions, options, answers), {
      statusCode: 400,
    });
  }
});
test('rejects multiple values for single-choice questions', () => {
  assert.throws(
    () =>
      validateAnswers([{ id: 2, answerType: 'single' }], options, [valid[1]]),
    { statusCode: 400 },
  );
});
test('config requires distinct nontrivial secrets and a database URL', () => {
  assert.throws(() => loadConfig({}));
  assert.throws(() =>
    loadConfig({
      JWT_ACCESS_SECRET: 'x'.repeat(32),
      JWT_REFRESH_SECRET: 'x'.repeat(32),
    }),
  );
  assert.equal(
    loadConfig({
      JWT_ACCESS_SECRET: 'x'.repeat(32),
      JWT_REFRESH_SECRET: 'y'.repeat(32),
      DATABASE_URL: 'postgres://localhost/test',
    }).cookieMaxAge,
    2592000,
  );
});
