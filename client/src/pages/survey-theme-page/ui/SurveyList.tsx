import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSetSurveyVisibilityMutation } from '@/entities/survey/api/queries';
import { Survey } from '@/entities/survey/model/types';
import { errorMessage } from '@/shared/api/errors';
import { Card } from '@/shared/ui';
export default function SurveyList({
  surveys,
  isAdmin,
}: {
  surveys: Survey[];
  isAdmin: boolean;
}) {
  const visibility = useSetSurveyVisibilityMutation();
  const [hideCompleted, setHideCompleted] = useState(false);
  const visible = surveys.filter((s) => !hideCompleted || !s.isCompleted);
  return (
    <>
      <label className="mb-5 flex items-center justify-end gap-2 text-sm text-[var(--secondary)]">
        <input
          type="checkbox"
          checked={hideCompleted}
          onChange={(e) => setHideCompleted(e.target.checked)}
          className="accent-[var(--accent)]"
        />
        Скрыть пройденные
      </label>
      {!visible.length ? (
        <Card className="text-[var(--secondary)]">Опросов пока нет</Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((s) => (
            <Card key={s.id} className="flex min-h-40 flex-col justify-between">
              <div>
                <Link
                  to={`/survey/${s.id}`}
                  className="text-lg font-medium hover:text-[var(--accent)]"
                >
                  {s.title}
                </Link>
                {s.isCompleted && (
                  <p className="mt-2 text-sm text-[var(--muted)]">Пройден</p>
                )}
              </div>
              {isAdmin && (
                <label className="mt-5 flex items-center gap-2 border-t border-[var(--border)] pt-4 text-sm text-[var(--secondary)]">
                  <input
                    type="checkbox"
                    checked={!s.hidden}
                    disabled={visibility.isPending}
                    onChange={(e) =>
                      visibility.mutate(
                        { surveyId: s.id, hidden: !e.target.checked },
                        {
                          onError: (error) => toast.error(errorMessage(error)),
                        },
                      )
                    }
                    className="accent-[var(--accent)]"
                  />
                  Доступен участникам
                </label>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
