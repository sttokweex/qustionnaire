import { Route, Routes, Navigate } from 'react-router-dom';
import { MainPage } from '@/pages/main-page';
import { QuestionPage } from '@/pages/question-page';
import { SurveyThemePage } from '@/pages/survey-theme-page';
import useAuth from '@/features/auth/useAuth';
import { AuthPage } from '@/pages/auth-page';
import { errorMessage } from '@/shared/api/errors';

export default function RouteProvider() {
  const { data: userData, isPending, error, refetch } = useAuth();
  if (isPending) return <div>Loading...</div>;
  if (error)
    return (
      <div role="alert">
        {errorMessage(error)} <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  if (!userData)
    return (
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  return (
    <Routes>
      <Route path="/home" element={<MainPage userData={userData} />} />
      <Route
        path="/theme/:themeId"
        element={<SurveyThemePage userData={userData} />}
      />
      <Route
        path="/survey/:surveyId"
        element={<QuestionPage userData={userData} />}
      />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}
