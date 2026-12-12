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
import { Page, PageHeading, Card, Button } from '@/shared/ui';
export default function QuestionPage({ userData }: { userData: UserData }) {
  const { surveyId } = useParams();
  const id = Number(surveyId);
  if (!Number.isSafeInteger(id) || id < 1) return <Page>Опрос не найден</Page>;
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
  const navigate = useNavigate(),
    state = useSurvey(surveyId, userData.id),
    submit = useSubmitSurveyMutation();
  if (state.isPending)
    return (
      <>
        <Header username={userData.username} />
        <Page>
          <p className="text-[var(--secondary)]">Загружаем опрос…</p>
        </Page>
      </>
    );
  if (state.error)
    return (
      <>
        <Header username={userData.username} />
        <Page>
          <Card role="alert" className="text-red-700">
            {errorMessage(state.error)}
          </Card>
        </Page>
      </>
    );
  if (!state.data || !state.questions.length)
    return (
      <>
        <Header username={userData.username} />
        <Page>
          <Card>В этом опросе пока нет вопросов</Card>
        </Page>
      </>
    );
  const { survey } = state.data;
  const current = state.questions[state.currentQuestionIndex];
  const results = state.questions.map((q) => {
    const answer = state.userAnswers[q.id];
    const values = Array.isArray(answer)
      ? answer
      : typeof answer === 'string'
        ? [answer]
        : [];
    const allowed = new Set(
      state.answers
        .filter((a) => a.questionId === q.id)
        .map((a) => a.answerText),
    );
    return {
      questionId: q.id,
      questionText: q.questionText,
      values: values
        .map((v) => v.trim())
        .filter((v) => v && (q.answerType === 'open' || allowed.has(v))),
    };
  });
  const allAnswered = results.every(
    (r, i) =>
      r.values.length > 0 &&
      (state.questions[i].answerType === 'multiple' || r.values.length === 1),
  );
  const send = async () => {
    if (!allAnswered || submit.isPending) return;
    try {
      await submit.mutateAsync({
        surveyId,
        answers: results.map(({ questionId, values }) => ({
          questionId,
          values,
        })),
      });
      state.clearDraft();
      toast.success('Ответы отправлены');
      navigate(`/theme/${survey.themeId}`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  return (
    <div className="min-h-screen">
      <Header username={userData.username} />
      <Page className="max-w-3xl">
        <Button
          variant="ghost"
          className="mb-5 px-2"
          onClick={() => navigate(`/theme/${survey.themeId}`)}
        >
          ← К опросам
        </Button>
        <PageHeading
          eyebrow="Опрос"
          title={survey.title}
          description="Ваши ответы сохраняются в черновике по мере заполнения"
        />
        {!state.surveyCompleted ? (
          <>
            <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-[var(--raised)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-[width]"
                style={{
                  width: `${((state.currentQuestionIndex + 1) / state.questions.length) * 100}%`,
                }}
              />
            </div>
            <Question
              question={current}
              answers={state.answers}
              singleSelectedOption={state.singleSelectedOption}
              multipleSelectedOptions={state.multipleSelectedOptions}
              openAnswer={state.openAnswer}
              setOpenAnswer={state.setAnswer}
              onOptionChange={(option) => {
                if (current.answerType === 'multiple')
                  state.setAnswer(
                    state.multipleSelectedOptions.includes(option)
                      ? state.multipleSelectedOptions.filter(
                          (v) => v !== option,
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
              isAllAnswered={allAnswered}
            />
            <QuestionNumbers
              questions={state.questions}
              currentQuestionIndex={state.currentQuestionIndex}
              onClick={state.setCurrentQuestionIndex}
            />
          </>
        ) : (
          <SurveyResults
            results={results}
            isPending={submit.isPending}
            onSend={send}
            onBack={() => state.setSurveyCompleted(false)}
          />
        )}
      </Page>
    </div>
  );
}
