const text = { type: 'string', minLength: 1, maxLength: 255, pattern: '\\S' };
const id = { type: 'integer', minimum: 1 };
const object = (properties, required = Object.keys(properties)) => ({
  type: 'object',
  additionalProperties: false,
  properties,
  required,
});
const credentials = object({
  username: { ...text, maxLength: 64, pattern: '^[a-zA-Z0-9_.-]+$' },
  password: { type: 'string', minLength: 1, maxLength: 72 },
});
export const schemas = {
  login: credentials,
  registration: {
    ...credentials,
    properties: {
      ...credentials.properties,
      password: { type: 'string', minLength: 8, maxLength: 72 },
    },
  },
  theme: object({ title: text }),
  themeId: object({ themeId: id }),
  surveyId: object({ surveyId: id }),
  visibility: object({ surveyId: id, hidden: { type: 'boolean' } }),
  survey: object({
    themeId: id,
    title: text,
    hidden: { type: 'boolean' },
    questions: {
      type: 'array',
      minItems: 1,
      maxItems: 100,
      items: object(
        {
          questionText: text,
          answerType: { enum: ['open', 'single', 'multiple'], type: 'string' },
          answerOptions: {
            type: 'array',
            maxItems: 100,
            items: text,
            uniqueItems: true,
          },
        },
        ['questionText', 'answerType'],
      ),
    },
  }),
  submission: object({
    surveyId: id,
    answers: {
      type: 'array',
      minItems: 1,
      maxItems: 100,
      items: object({
        questionId: id,
        values: {
          type: 'array',
          minItems: 1,
          maxItems: 100,
          items: text,
          uniqueItems: true,
        },
      }),
    },
  }),
};
