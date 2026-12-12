import ApiError from '../exceptions/api-error.js';

export function validateAnswers(questions, options, answers) {
  if (
    answers.length !== questions.length ||
    new Set(answers.map((answer) => answer.questionId)).size !==
      questions.length
  ) {
    throw ApiError.BadRequest('Answer every question exactly once');
  }
  const questionMap = new Map(
    questions.map((question) => [question.id, question]),
  );
  return answers.map(({ questionId, values }) => {
    const question = questionMap.get(questionId);
    if (!question)
      throw ApiError.BadRequest('Question does not belong to this survey');
    const normalized = values.map((value) => value.trim());
    if (
      !normalized.length ||
      normalized.some((value) => !value || value.length > 255) ||
      new Set(normalized).size !== normalized.length
    )
      throw ApiError.BadRequest('Invalid or duplicate answers');
    if (question.answerType !== 'multiple' && normalized.length !== 1)
      throw ApiError.BadRequest('Expected one answer');
    if (question.answerType !== 'open') {
      const allowed = new Set(
        options
          .filter((option) => option.questionId === questionId)
          .map((option) => option.answerText),
      );
      if (normalized.some((value) => !allowed.has(value)))
        throw ApiError.BadRequest('Invalid answer option');
    }
    return { questionId, values: normalized };
  });
}
