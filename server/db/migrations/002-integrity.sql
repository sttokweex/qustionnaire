CREATE UNIQUE INDEX IF NOT EXISTS survey_theme_title_unique ON surveys ("themeId", title);
CREATE UNIQUE INDEX IF NOT EXISTS completion_user_survey_unique ON "endedSurveys" ("userId", "surveyId");
CREATE UNIQUE INDEX IF NOT EXISTS stats_answer_unique ON "answerStats" ("surveyId", "questionId", "answerText");
CREATE UNIQUE INDEX IF NOT EXISTS token_user_unique ON tokens ("userId");
CREATE UNIQUE INDEX IF NOT EXISTS option_question_text_unique ON "answerOptions" ("questionId", "answerText");
CREATE INDEX IF NOT EXISTS questions_survey_idx ON "surveyQuestions" ("surveyId");
CREATE INDEX IF NOT EXISTS answers_user_survey_idx ON "userAnswers" ("userId", "surveyId");
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'surveys_theme_fk' AND conrelid = 'surveys'::regclass) THEN
    ALTER TABLE surveys ADD CONSTRAINT surveys_theme_fk FOREIGN KEY ("themeId") REFERENCES surveythemes(id);
  END IF;
END $$;
ALTER TABLE tokens ALTER COLUMN "userId" SET NOT NULL;
ALTER TABLE users ALTER COLUMN username SET NOT NULL;
ALTER TABLE users ALTER COLUMN password SET NOT NULL;
ALTER TABLE users ALTER COLUMN role SET NOT NULL;
