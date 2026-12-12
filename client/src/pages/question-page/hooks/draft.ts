export type Answers = Record<string, string | string[]>;
export interface Draft {
  index: number;
  answers: Answers;
}
export const draftKey = (userId: number, surveyId: number) =>
  `survey-draft:${userId}:${surveyId}`;
export function parseDraft(raw: string | null): Draft {
  try {
    const value: unknown = JSON.parse(raw || 'null');
    if (!value || typeof value !== 'object') return { index: 0, answers: {} };
    const draft = value as Partial<Draft>;
    const answers: Answers = {};
    if (
      draft.answers &&
      typeof draft.answers === 'object' &&
      !Array.isArray(draft.answers)
    ) {
      for (const [key, answer] of Object.entries(draft.answers)) {
        if (
          /^[1-9]\d*$/.test(key) &&
          (typeof answer === 'string' ||
            (Array.isArray(answer) &&
              answer.every((item) => typeof item === 'string')))
        )
          answers[key] = answer;
      }
    }
    return {
      index:
        Number.isSafeInteger(draft.index) && draft.index! >= 0
          ? draft.index!
          : 0,
      answers,
    };
  } catch {
    return { index: 0, answers: {} };
  }
}
