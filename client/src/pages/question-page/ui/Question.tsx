import { Answer } from '@/entities/answer/model/types';
import { Question } from '@/entities/question/model/types';
import { Card, Textarea } from '@/shared/ui';
export interface QuestionProps {
  question: Question;
  answers: Answer[];
  singleSelectedOption: string | null;
  multipleSelectedOptions: string[];
  openAnswer: string;
  setOpenAnswer: (value: string) => void;
  onOptionChange: (option: string) => void;
}
export default function QuestionView({
  question,
  answers,
  singleSelectedOption,
  multipleSelectedOptions,
  openAnswer,
  setOpenAnswer,
  onOptionChange,
}: QuestionProps) {
  return (
    <Card className="my-6 min-h-48">
      <h2 className="mb-6 text-xl font-medium leading-7">
        {question.questionText}
      </h2>
      {question.answerType === 'open' ? (
        <Textarea
          value={openAnswer}
          onChange={(e) => setOpenAnswer(e.target.value)}
          placeholder="Напишите ответ"
          maxLength={255}
        />
      ) : (
        <div className="grid gap-2">
          {answers
            .filter((a) => a.questionId === question.id)
            .map((a) => (
              <label
                key={a.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-[var(--border)] px-4 py-3 text-[var(--secondary)] transition-colors hover:bg-[var(--background)]"
              >
                <input
                  type={
                    question.answerType === 'multiple' ? 'checkbox' : 'radio'
                  }
                  name={`question-${question.id}`}
                  checked={
                    question.answerType === 'multiple'
                      ? multipleSelectedOptions.includes(a.answerText)
                      : singleSelectedOption === a.answerText
                  }
                  onChange={() => onOptionChange(a.answerText)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>{a.answerText}</span>
              </label>
            ))}
        </div>
      )}
    </Card>
  );
}
