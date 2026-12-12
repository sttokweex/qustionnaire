import { SurveyTheme } from '@/entities/surveyTheme/model/types';

import { Link } from 'react-router-dom';
export default function ThemeItem({
  theme,
}: {
  theme: SurveyTheme;
  onDelete?: (id: number) => void;
}) {
  return (
    <Link
      to={`/theme/${theme.id}`}
      className="group flex min-h-36 flex-col justify-between rounded-xl border border-[var(--border)] bg-white p-5 shadow-[var(--shadow)] transition-colors hover:border-orange-300 hover:bg-orange-50/40"
    >
      <span className="text-xs text-[var(--muted)]">Тема опросов</span>
      <span className="text-lg font-medium text-[var(--foreground)]">
        {theme.title}
      </span>
      <span className="text-sm font-medium text-[var(--accent)]">
        Посмотреть опросы <span aria-hidden="true">↗</span>
      </span>
    </Link>
  );
}
