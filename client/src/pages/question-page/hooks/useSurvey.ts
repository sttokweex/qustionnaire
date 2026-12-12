import { useEffect, useState } from 'react';
import { useGetQuestions } from '@/entities/survey/api/queries';
import { draftKey, parseDraft, Draft } from './draft';

export const useSurvey = (surveyId: number, userId: number) => {
  const query = useGetQuestions(surveyId);
  const key = draftKey(userId, surveyId);
  const [draft, setDraft] = useState<Draft>(() => {
    try {
      return parseDraft(localStorage.getItem(key));
    } catch {
      return parseDraft(null);
    }
  });
  const [surveyCompleted, setSurveyCompleted] = useState(false);
  const questions = query.data?.questions || [];
  const currentQuestionIndex = Math.min(
    draft.index,
    Math.max(questions.length - 1, 0),
  );
  const currentQuestion = questions[currentQuestionIndex];
  const value = currentQuestion ? draft.answers[currentQuestion.id] : undefined;
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(draft));
    } catch {
      /* Continue without persistence when storage is unavailable. */
    }
  }, [key, draft]);
  const setAnswer = (answer: string | string[]) => {
    if (currentQuestion)
      setDraft((previous) => ({
        ...previous,
        answers: { ...previous.answers, [currentQuestion.id]: answer },
      }));
  };
  return {
    ...query,
    questions,
    answers: query.data?.answers || [],
    currentQuestionIndex,
    setCurrentQuestionIndex: (index: number) =>
      setDraft((previous) => ({
        ...previous,
        index: Math.max(0, Math.min(index, questions.length - 1)),
      })),
    userAnswers: draft.answers,
    singleSelectedOption: typeof value === 'string' ? value : null,
    multipleSelectedOptions: Array.isArray(value) ? value : [],
    openAnswer: typeof value === 'string' ? value : '',
    setAnswer,
    surveyCompleted,
    setSurveyCompleted,
    clearDraft: () => {
      try {
        localStorage.removeItem(key);
      } catch {
        /* Storage is optional. */
      }
    },
  };
};
