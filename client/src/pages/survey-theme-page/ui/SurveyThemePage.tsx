import { useParams, useNavigate } from 'react-router-dom';
import { Header } from '@/widgets/header';
import {
  useAddSurveyMutation,
  useSurveysByTheme,
} from '@/entities/survey/api/queries';
import { useSurveyThemes } from '@/entities/surveyTheme/api/queries';
import { UserData } from '@/entities/user/model/types';
import { errorMessage } from '@/shared/api/errors';
import SurveyForm, { SurveyFormData } from './SurveyForm';
import SurveyList from './SurveyList';

export default function SurveyThemePage({ userData }: { userData: UserData }) {
  const { themeId } = useParams();
  const id = Number(themeId);
  if (!Number.isSafeInteger(id) || id < 1) return <div>Invalid theme.</div>;
  return <ThemeContent key={id} themeId={id} userData={userData} />;
}
function ThemeContent({
  themeId,
  userData,
}: {
  themeId: number;
  userData: UserData;
}) {
  const navigate = useNavigate();
  const create = useAddSurveyMutation();
  const { data: surveys = [], isPending, error } = useSurveysByTheme(themeId);
  const { data: themes } = useSurveyThemes();
  const title =
    themes?.find((theme) => theme.id === themeId)?.title || 'Surveys';
  const onSubmit = async (data: SurveyFormData) => {
    await create.mutateAsync({
      themeId,
      title: data.title,
      hidden: data.flag === 'private',
      questions: data.questions.map((question) => ({
        questionText: question.questionText,
        answerType: question.answerType,
        answerOptions:
          question.answerType === 'open'
            ? []
            : question.answerOptions
                .split(/\r?\n/)
                .map((option) => option.trim())
                .filter(Boolean),
      })),
    });
  };
  return (
    <div className="min-h-screen w-full bg-gray-50">
      <Header username={userData.username} />
      <div className="p-4">
        <button
          onClick={() => navigate('/home')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          Back to Themes
        </button>
      </div>
      {userData.role === 'admin' && (
        <div className="my-6 p-4 bg-white rounded-lg shadow">
          <SurveyForm onSubmit={onSubmit} />
        </div>
      )}
      <h1 className="text-3xl font-bold text-center mb-4 text-purple-800">
        {title}
      </h1>
      {isPending ? (
        <div>Loading surveys...</div>
      ) : error ? (
        <div role="alert">{errorMessage(error)}</div>
      ) : (
        <SurveyList surveys={surveys} isAdmin={userData.role === 'admin'} />
      )}
    </div>
  );
}
