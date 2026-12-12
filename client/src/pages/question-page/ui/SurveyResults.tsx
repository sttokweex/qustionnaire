import { Button, Card } from '@/shared/ui';
interface Props {
  results: { questionId: number; questionText: string; values: string[] }[];
  isPending: boolean;
  onSend: () => void;
  onBack: () => void;
}
export default function SurveyResults({
  results,
  isPending,
  onSend,
  onBack,
}: Props) {
  return (
    <Card>
      <h2 className="mb-5 text-xl font-medium">Проверьте ответы</h2>
      <dl className="mb-6 grid gap-5">
        {results.map((r) => (
          <div
            key={r.questionId}
            className="border-b border-[var(--border)] pb-4 last:border-0"
          >
            <dt className="mb-1 text-sm font-medium text-[var(--secondary)]">
              {r.questionText}
            </dt>
            <dd className="whitespace-pre-wrap">
              {r.values.join('; ') || 'Ответ не указан'}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="secondary" disabled={isPending} onClick={onBack}>
          Вернуться к вопросам
        </Button>
        <Button disabled={isPending} onClick={onSend}>
          {isPending ? 'Отправляем…' : 'Отправить ответы'}
        </Button>
      </div>
    </Card>
  );
}
