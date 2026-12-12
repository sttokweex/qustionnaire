import sequelize from '../db/connection.js';
import SurveyThemes from '../models/surveyThemes.js';
import Survey from '../models/survey.js';
import SurveyQuestions from '../models/surveyQuestions.js';
import AnswerOptions from '../models/answerOptions.js';
import EndedSurveys from '../models/endedSurveys.js';
import ApiError from '../exceptions/api-error.js';

export async function getAccessibleSurvey(id, user, transaction, lock = false) {
  const survey = await Survey.findByPk(id, {
    transaction,
    ...(lock ? { lock: transaction.LOCK.UPDATE } : {}),
  });
  if (!survey || (survey.hidden && user.role !== 'admin'))
    throw ApiError.NotFound('Survey not found');
  return survey;
}
export default {
  async list(themeId, user) {
    if (!(await SurveyThemes.findByPk(themeId)))
      throw ApiError.NotFound('Theme not found');
    const surveys = await Survey.findAll({
      where: { themeId, ...(user.role === 'admin' ? {} : { hidden: false }) },
      order: [['id', 'ASC']],
    });
    const completed = await EndedSurveys.findAll({
      where: { userId: user.id },
    });
    const ids = new Set(completed.map((item) => item.surveyId));
    return surveys.map((survey) => ({
      ...survey.toJSON(),
      isCompleted: ids.has(survey.id),
    }));
  },
  async create({ themeId, title, hidden, questions }) {
    return sequelize.transaction(async (transaction) => {
      if (!(await SurveyThemes.findByPk(themeId, { transaction })))
        throw ApiError.NotFound('Theme not found');
      for (const question of questions) {
        if (question.answerType !== 'open' && !question.answerOptions?.length)
          throw ApiError.BadRequest('Choice questions require answer options');
        if (
          question.answerOptions &&
          new Set(question.answerOptions.map((option) => option.trim()))
            .size !== question.answerOptions.length
        )
          throw ApiError.BadRequest('Answer options must be unique');
      }
      const survey = await Survey.create(
        { themeId, title: title.trim(), hidden },
        { transaction },
      );
      for (const question of questions) {
        const created = await SurveyQuestions.create(
          {
            surveyId: survey.id,
            questionText: question.questionText.trim(),
            answerType: question.answerType,
          },
          { transaction },
        );
        if (question.answerType !== 'open')
          await AnswerOptions.bulkCreate(
            question.answerOptions.map((answerText) => ({
              questionId: created.id,
              answerText: answerText.trim(),
            })),
            { transaction },
          );
      }
      return { ...survey.toJSON(), isCompleted: false };
    });
  },
  async get(id, user) {
    const survey = await getAccessibleSurvey(id, user);
    const questions = await SurveyQuestions.findAll({
      where: { surveyId: id },
      order: [['id', 'ASC']],
    });
    const answers = await AnswerOptions.findAll({
      where: { questionId: questions.map((question) => question.id) },
      order: [['id', 'ASC']],
    });
    return { survey, questions, answers };
  },
  async setVisibility(id, hidden) {
    const [count] = await Survey.update({ hidden }, { where: { id } });
    if (!count) throw ApiError.NotFound('Survey not found');
    return { hidden };
  },
};
