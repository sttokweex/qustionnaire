import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Header } from '@/widgets/header';
import { useSubmitSurveyMutation } from '@/entities/survey/api/queries';
import { UserData } from '@/entities/user/model/types';
import { errorMessage } from '@/shared/api/errors';
import { useSurvey } from '../hooks/useSurvey';
import Question from './Question';
import QuestionNavigation from './QuestionNavigation';
import QuestionNumbers from './QuestionNumbers';
import SurveyResults from './SurveyResults';

export default function QuestionPage({ userData }: { userData: UserData }) {
  const { surveyId } = useParams();
  const id = Number(surveyId);
  if (!Number.isSafeInteger(id) || id < 1) return <div>Invalid survey.</div>;
  return (
    <SurveyContent
      key={`${userData.id}:${id}`}
      surveyId={id}
      userData={userData}
    />
  );
}
function SurveyContent({
  surveyId,
  userData,
}: {
  surveyId: number;
  userData: UserData;
}) {
  const navigate = useNavigate();
  const state = useSurvey(surveyId, userData.id);
  const submit = useSubmitSurveyMutation();
  if (state.isPending) return <div>Loading...</div>;
  if (state.error) return <div role="alert">{errorMessage(state.error)}</div>;
  if (!state.data || !state.questions.length)
    return <div>No questions available.</div>;
  const { survey } = state.data;
  const currentQuestion = state.questions[state.currentQuestionIndex];
  const results = state.questions.map((question) => {
    const answer = state.userAnswers[question.id];
    const values = Array.isArray(answer)
      ? answer
      : typeof answer === 'string'
        ? [answer]
        : [];
    const allowed = new Set(
      state.answers
        .filter((option) => option.questionId === question.id)
        .map((option) => option.answerText),
    );
    const valid = values
      .map((value) => value.trim())
      .filter(
        (value) =>
          value && (question.answerType === 'open' || allowed.has(value)),
      );
    return {
      questionId: question.id,
      questionText: question.questionText,
      values: valid,
    };
  });
  const isAllAnswered = results.every(
    (result, index) =>
      result.values.length > 0 &&
      (state.questions[index].answerType === 'multiple' ||
        result.values.length === 1),
  );
  const sendResults = async () => {
    if (!isAllAnswered || submit.isPending) return;
    try {
      await submit.mutateAsync({
        surveyId,
        answers: results.map(({ questionId, values }) => ({
          questionId,
          values,
        })),
      });
      state.clearDraft();
      toast.success('Survey results successfully submitted!');
      navigate(`/theme/${survey.themeId}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return (
    <>
      <Header username={userData.username} />
      <div className="max-w-xl mx-auto p-4 bg-gray-50 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center mb-2 text-purple-800">
          {survey.title}
        </h1>
        {!state.surveyCompleted ? (
          <>
            <Question
              question={currentQuestion}
              answers={state.answers}
              singleSelectedOption={state.singleSelectedOption}
              multipleSelectedOptions={state.multipleSelectedOptions}
              openAnswer={state.openAnswer}
              setOpenAnswer={state.setAnswer}
              onOptionChange={(option) => {
                if (currentQuestion.answerType === 'multiple')
                  state.setAnswer(
                    state.multipleSelectedOptions.includes(option)
                      ? state.multipleSelectedOptions.filter(
                          (value) => value !== option,
                        )
                      : [...state.multipleSelectedOptions, option],
                  );
                else state.setAnswer(option);
              }}
            />
            <QuestionNavigation
              currentQuestionIndex={state.currentQuestionIndex}
              onPrev={() =>
                state.setCurrentQuestionIndex(state.currentQuestionIndex - 1)
              }
              onNext={() =>
                state.setCurrentQuestionIndex(state.currentQuestionIndex + 1)
              }
              totalQuestions={state.questions.length}
              onComplete={() => state.setSurveyCompleted(true)}
              isAllAnswered={isAllAnswered}
            />
            <QuestionNumbers
              questions={state.questions}
              currentQuestionIndex={state.currentQuestionIndex}
              onClick={state.setCurrentQuestionIndex}
            />
            <button
              onClick={() => navigate(`/theme/${survey.themeId}`)}
              className="mt-4 px-4 py-2 bg-gray-400 text-white rounded-lg"
            >
              Back to Surveys
            </button>
          </>
        ) : (
          <SurveyResults
            results={results}
            isPending={submit.isPending}
            onSend={sendResults}
            onBack={() => state.setSurveyCompleted(false)}
          />
        )}
      </div>
    </>
  );
}
