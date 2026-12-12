import React, { useEffect } from 'react';
import { toast } from 'react-toastify';
import { Header } from '@/widgets/header';
import { useSurveyThemes } from '@/entities/surveyTheme/api/queries';
import { UserData } from '@/entities/user/model/types';
import AddThemeForm from './AddThemeForm';
import ThemesList from './ThemesList';
import { Page, PageHeading, Card } from '@/shared/ui';
export interface MainPageProps {
  userData: UserData;
}
const MainPage: React.FC<MainPageProps> = ({ userData }) => {
  const { data: themes, isLoading, error } = useSurveyThemes();
  useEffect(() => {
    if (error) toast.error(`Не удалось загрузить темы: ${error.message}`);
  }, [error]);
  return (
    <div className="min-h-screen">
      <Header username={userData.username} />
      <Page>
        <PageHeading
          eyebrow="Опросник"
          title="Темы опросов"
          description="Выберите тему, чтобы посмотреть доступные опросы"
        />
        {userData.role === 'admin' && (
          <div className="mb-8">
            <AddThemeForm
              onThemeAdded={() => toast.success('Тема добавлена')}
            />
          </div>
        )}
        {isLoading ? (
          <p className="py-8 text-[var(--secondary)]">Загружаем темы…</p>
        ) : themes?.length ? (
          <ThemesList themes={themes} />
        ) : (
          <Card className="text-[var(--secondary)]">
            Пока нет доступных тем
          </Card>
        )}
      </Page>
    </div>
  );
};
MainPage.displayName = 'MainPage';
export default React.memo(MainPage);
