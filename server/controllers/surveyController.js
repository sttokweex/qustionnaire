export function createSurveyController({ themes, surveys, results }) {
  return {
    getThemes: () => themes.list(),
    addTheme: async (request, reply) => {
      reply.code(201);
      return themes.create(request.body);
    },
    getSurveys: (request) => surveys.list(request.body.themeId, request.user),
    addSurvey: async (request, reply) => {
      reply.code(201);
      return surveys.create(request.body);
    },
    getQuestions: (request) => surveys.get(request.body.surveyId, request.user),
    submitSurvey: (request) => results.submit(request.body, request.user),
    setVisibility: (request) =>
      surveys.setVisibility(request.body.surveyId, request.body.hidden),
  };
}
