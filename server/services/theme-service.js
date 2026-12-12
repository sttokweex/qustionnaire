import SurveyThemes from '../models/surveyThemes.js';

export default {
  list: () => SurveyThemes.findAll({ order: [['id', 'ASC']] }),
  create: ({ title }) => SurveyThemes.create({ title: title.trim() }),
};
