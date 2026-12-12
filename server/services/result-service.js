import sequelize from '../db/connection.js';
import SurveyQuestions from '../models/surveyQuestions.js';
import AnswerOptions from '../models/answerOptions.js';
import EndedSurveys from '../models/endedSurveys.js';
import AnswerStats from '../models/answerStats.js';
import UserAnswers from '../models/userAnswers.js';
import { getAccessibleSurvey } from './survey-service.js';
import ApiError from '../exceptions/api-error.js';

import { validateAnswers } from './validate-answers.js';
export default {
  async submit({ surveyId, answers }, user) {
    return sequelize.transaction(async (transaction) => {
      // Serialize submissions per survey so completion and aggregate counts commit together.
      await getAccessibleSurvey(surveyId, user, transaction, true);
      if (
        await EndedSurveys.findOne({
          where: { surveyId, userId: user.id },
          transaction,
        })
      )
        throw ApiError.Conflict('Survey already completed');
      const questions = await SurveyQuestions.findAll({
        where: { surveyId },
        transaction,
      });
      const options = await AnswerOptions.findAll({
        where: { questionId: questions.map((question) => question.id) },
        transaction,
      });
      const validated = validateAnswers(questions, options, answers);
      for (const { questionId, values } of validated) {
        for (const answerText of values) {
          await UserAnswers.create(
            { surveyId, questionId, userId: user.id, answerText },
            { transaction },
          );
          const [stat, created] = await AnswerStats.findOrCreate({
            where: { surveyId, questionId, answerText },
            defaults: { count: 1 },
            transaction,
          });
          if (!created) await stat.increment('count', { transaction });
        }
      }
      await EndedSurveys.create({ surveyId, userId: user.id }, { transaction });
      return { message: 'Survey submitted successfully' };
    });
  },
};
