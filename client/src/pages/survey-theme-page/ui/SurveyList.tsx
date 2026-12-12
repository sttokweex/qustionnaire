import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSetSurveyVisibilityMutation } from '@/entities/survey/api/queries';
import { Survey } from '@/entities/survey/model/types';
import { errorMessage } from '@/shared/api/errors';

export default function SurveyList({
  surveys,
  isAdmin,
}: {
  surveys: Survey[];
  isAdmin: boolean;
}) {
  const visibility = useSetSurveyVisibilityMutation();
  const [hideCompleted, setHideCompleted] = useState(false);
  const visible = surveys.filter(
    (survey) => !hideCompleted || !survey.isCompleted,
  );
  return (
    <div>
      <label className="flex justify-end gap-2 px-6">
        <input
          type="checkbox"
          checked={hideCompleted}
          onChange={(event) => setHideCompleted(event.target.checked)}
        />
        Hide completed surveys
      </label>
      {!visible.length && (
        <div className="text-center text-gray-600 p-6">No surveys</div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
        {visible.map((survey) => (
          <div
            key={survey.id}
            className="bg-gradient-to-r from-green-100 to-blue-100 rounded-lg p-8 shadow-lg flex flex-col items-center"
          >
            <Link
              to={`/survey/${survey.id}`}
              className="text-xl font-semibold mb-4"
            >
              {survey.title}
              {survey.isCompleted && ' (completed)'}
            </Link>
            {isAdmin && (
              <label className="flex gap-2">
                <input
                  type="checkbox"
                  checked={!survey.hidden}
                  disabled={visibility.isPending}
                  onChange={(event) =>
                    visibility.mutate(
                      { surveyId: survey.id, hidden: !event.target.checked },
                      { onError: (error) => toast.error(errorMessage(error)) },
                    )
                  }
                />
                Visible for users
              </label>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
