// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useSurvey } from './useSurvey';
import { draftKey } from './draft';
vi.mock('@/entities/survey/api/queries', () => ({
  useGetQuestions: () => ({
    data: {
      questions: [
        { id: 1, answerType: 'open' },
        { id: 2, answerType: 'single' },
      ],
      answers: [],
    },
  }),
}));
beforeEach(() => localStorage.clear());
afterEach(cleanup);
it('navigation does not copy an answer to another question', () => {
  const { result } = renderHook(() => useSurvey(1, 1));
  act(() => result.current.setAnswer('first'));
  act(() => result.current.setCurrentQuestionIndex(1));
  expect(result.current.singleSelectedOption).toBeNull();
  act(() => result.current.setAnswer('second'));
  act(() => result.current.setCurrentQuestionIndex(0));
  expect(result.current.openAnswer).toBe('first');
  expect(result.current.userAnswers).toEqual({ 1: 'first', 2: 'second' });
});
it('restores a draft and clamps a stale index', () => {
  localStorage.setItem(
    draftKey(7, 9),
    JSON.stringify({ index: 999, answers: { 2: 'saved' } }),
  );
  const { result } = renderHook(() => useSurvey(9, 7));
  expect(result.current.currentQuestionIndex).toBe(1);
  expect(result.current.singleSelectedOption).toBe('saved');
});
it('does not load another user’s draft', () => {
  localStorage.setItem(
    draftKey(1, 1),
    JSON.stringify({ index: 0, answers: { 1: 'private' } }),
  );
  const { result } = renderHook(() => useSurvey(1, 2));
  expect(result.current.userAnswers).toEqual({});
});
