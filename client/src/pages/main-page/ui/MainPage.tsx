import React, { useEffect } from 'react';
import { toast } from 'react-toastify';
import { Header } from '@/widgets/header';
import { useSurveyThemes } from '@/entities/surveyTheme/api/queries';
import AddThemeForm from './AddThemeForm';
import ThemesList from './ThemesList';
import { UserData } from '@/entities/user/model/types';

export interface MainPageProps {
  userData: UserData;
}
const MainPage: React.FC<MainPageProps> = ({ userData }) => {
  const { data: themes, isLoading, error } = useSurveyThemes();

  useEffect(() => {
    if (error) {
      toast.error(`Error loading themes: ${error.message}`);
    }
  }, [error]);

  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      <Header username={userData.username} />
      <main className="flex-1 p-6 overflow-y-auto flex flex-col">
        {userData.role === 'admin' && (
          <AddThemeForm
            onThemeAdded={() => {
              toast.success('Theme added successfully!');
            }}
          />
        )}
        <h2 className="text-2xl font-semibold text-gray-800 mt-6 mb-4 text-center">
          Survey Themes
        </h2>
        {isLoading && <div className="text-gray-600">Loading themes...</div>}
        {themes && themes.length > 0 ? (
          <ThemesList themes={themes} onDelete={undefined} />
        ) : (
          <div className="text-gray-600 mt-4">No available themes.</div>
        )}
      </main>
    </div>
  );
};

MainPage.displayName = 'MainPage';

export default React.memo(MainPage);
