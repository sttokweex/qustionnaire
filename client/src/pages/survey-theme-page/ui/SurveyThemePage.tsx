import { useNavigate, useParams } from 'react-router-dom';
import { Header } from '@/widgets/header';
import {
  useAddSurveyMutation,
  useSurveysByTheme,
} from '@/entities/survey/api/queries';
import { useSurveyThemes } from '@/entities/surveyTheme/api/queries';
import { UserData } from '@/entities/user/model/types';
import { errorMessage } from '@/shared/api/errors';
import { Button, Page, PageHeading, Card } from '@/shared/ui';
import SurveyForm, { SurveyFormData } from './SurveyForm';
import SurveyList from './SurveyList';
export default function SurveyThemePage({ userData }: { userData: UserData }) {
  const { themeId } = useParams();
  const id = Number(themeId);
  if (!Number.isSafeInteger(id) || id < 1) return <Page>Тема не найдена</Page>;
  return <ThemeContent key={id} themeId={id} userData={userData} />;
}
function ThemeContent({
  themeId,
  userData,
}: {
  themeId: number;
  userData: UserData;
}) {
  const navigate = useNavigate(),
    create = useAddSurveyMutation();
  const { data: surveys = [], isPending, error } = useSurveysByTheme(themeId);
  const { data: themes } = useSurveyThemes();
  const title = themes?.find((t) => t.id === themeId)?.title || 'Опросы';
  const onSubmit = async (data: SurveyFormData): Promise<void> => {
    await create.mutateAsync({
      themeId,
      title: data.title,
      hidden: data.flag === 'private',
      questions: data.questions.map((q) => ({
        questionText: q.questionText,
        answerType: q.answerType,
        answerOptions:
          q.answerType === 'open'
            ? []
            : q.answerOptions
                .split(/\r?\n/)
                .map((x) => x.trim())
                .filter(Boolean),
      })),
    });
  };
  return (
    <div className="min-h-screen">
      <Header username={userData.username} />
      <Page>
        <Button
          variant="ghost"
          className="mb-6 px-2"
          onClick={() => navigate('/home')}
        >
          ← Все темы
        </Button>
        <PageHeading
          eyebrow="Тема опросов"
          title={title}
          description="Выберите опрос и поделитесь своим мнением"
        />
        {userData.role === 'admin' && (
          <div className="mb-8">
            <SurveyForm onSubmit={onSubmit} />
          </div>
        )}
        {isPending ? (
          <p className="py-8 text-[var(--secondary)]">Загружаем опросы…</p>
        ) : error ? (
          <Card role="alert" className="text-red-700">
            {errorMessage(error)}
          </Card>
        ) : (
          <SurveyList surveys={surveys} isAdmin={userData.role === 'admin'} />
        )}
      </Page>
    </div>
  );
}
