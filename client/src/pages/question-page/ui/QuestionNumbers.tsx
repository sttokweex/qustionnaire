import { Question } from '@/entities/question/model/types';
export default function QuestionNumbers({
  questions,
  currentQuestionIndex,
  onClick,
}: {
  questions: Question[];
  currentQuestionIndex: number;
  onClick: (index: number) => void;
}) {
  return (
    <nav
      aria-label="Навигация по вопросам"
      className="flex flex-wrap justify-center gap-2"
    >
      {questions.map((_, i) => (
        <button
          type="button"
          key={i}
          aria-label={`Вопрос ${i + 1}`}
          aria-current={currentQuestionIndex === i ? 'step' : undefined}
          onClick={() => onClick(i)}
          className={`grid h-9 w-9 place-items-center rounded-lg border text-sm transition-colors ${currentQuestionIndex === i ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--border)] bg-white text-[var(--secondary)] hover:bg-[var(--raised)]'}`}
        >
          {i + 1}
        </button>
      ))}
    </nav>
  );
}
