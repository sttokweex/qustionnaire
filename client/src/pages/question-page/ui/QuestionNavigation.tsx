import { Button } from '@/shared/ui';
export interface QuestionNavigationProps {
  currentQuestionIndex: number;
  onPrev: () => void;
  onNext: () => void;
  totalQuestions: number;
  onComplete: () => void;
  isAllAnswered: boolean;
}
export default function QuestionNavigation({
  currentQuestionIndex,
  onPrev,
  onNext,
  totalQuestions,
  onComplete,
  isAllAnswered,
}: QuestionNavigationProps) {
  const last = currentQuestionIndex >= totalQuestions - 1;
  return (
    <div className="my-5 flex flex-wrap items-center justify-between gap-3">
      <Button
        variant="secondary"
        onClick={onPrev}
        disabled={currentQuestionIndex === 0}
      >
        Назад
      </Button>
      <span className="text-sm text-[var(--muted)]">
        Вопрос {currentQuestionIndex + 1} из {totalQuestions}
      </span>
      {last ? (
        <Button onClick={onComplete} disabled={!isAllAnswered}>
          К ответам
        </Button>
      ) : (
        <Button onClick={onNext}>Далее</Button>
      )}
    </div>
  );
}
