import { describe, expect, it } from 'vitest';
import { draftKey, parseDraft } from './draft';
describe('survey drafts', () => {
  it('scopes drafts to both the user and survey', () => {
    expect(new Set([draftKey(1, 1), draftKey(1, 2), draftKey(2, 1)]).size).toBe(
      3,
    );
  });
  it('recovers from invalid JSON and invalid indexes', () => {
    expect(parseDraft('{')).toEqual({ index: 0, answers: {} });
    expect(
      parseDraft(
        '{"index":-1,"answers":{"1":"ok","2":null,"3":["a",3],"__proto__":"bad"}}',
      ),
    ).toEqual({ index: 0, answers: { '1': 'ok' } });
  });
  it('preserves open text and arrays without splitting on commas', () => {
    const draft = {
      index: 2,
      answers: { '1': 'Text, with comma', '2': ['A, B', 'C'] },
    };
    expect(parseDraft(JSON.stringify(draft))).toEqual(draft);
  });
});
