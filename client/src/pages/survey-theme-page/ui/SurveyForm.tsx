import { errorMessage } from '@/shared/api/errors';
import { useForm, useFieldArray } from 'react-hook-form';
import { toast } from 'react-toastify';
import { Button, Card, Input, Select, Textarea } from '@/shared/ui';
export interface QuestionWithoutId {
  questionText: string;
  answerOptions: string;
  answerType: 'single' | 'multiple' | 'open';
}
export interface SurveyFormData {
  title: string;
  flag: 'private' | 'public';
  questions: QuestionWithoutId[];
}
export default function SurveyForm({
  onSubmit,
}: {
  onSubmit: (data: SurveyFormData) => Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm<SurveyFormData>({
    defaultValues: {
      questions: [
        { questionText: '', answerOptions: '', answerType: 'single' },
      ],
      title: '',
      flag: 'private',
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'questions',
  });
  const types = watch('questions');
  const submit = async (data: SurveyFormData) => {
    data.questions = data.questions.map((q) => ({
      ...q,
      answerOptions: ['single', 'multiple'].includes(q.answerType)
        ? Array.from(
            new Set(q.answerOptions.split(/\r?\n/).map((x) => x.trim())),
          ).join('\n')
        : q.answerOptions,
    }));
    try {
      await onSubmit(data);
      toast.success('Опрос создан');
      reset({
        questions: [
          { questionText: '', answerOptions: '', answerType: 'single' },
        ],
        title: '',
        flag: 'private',
      });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  return (
    <Card>
      <h2 className="mb-5 text-xl font-medium">Создать опрос</h2>
      <form onSubmit={handleSubmit(submit)} className="grid gap-5">
        <label className="grid gap-2 text-sm font-medium">
          Название опроса
          <Input
            {...register('title')}
            placeholder="Например, обратная связь о мероприятии"
            maxLength={255}
            required
          />
        </label>
        <fieldset className="flex flex-wrap gap-5 text-sm text-[var(--secondary)]">
          <legend className="mb-3 font-medium text-[var(--foreground)]">
            Кто может пройти опрос
          </legend>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              {...register('flag')}
              value="private"
              className="accent-[var(--accent)]"
            />
            Только участники по ссылке
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              {...register('flag')}
              value="public"
              className="accent-[var(--accent)]"
            />
            Все пользователи
          </label>
        </fieldset>
        <div>
          <h3 className="mb-3 text-base font-medium">Вопросы</h3>
          <div className="grid gap-4">
            {fields.map((field, i) => (
              <div
                key={field.id}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium">Вопрос {i + 1}</span>
                  <Button
                    type="button"
                    variant="danger"
                    className="min-h-8 px-2"
                    onClick={() =>
                      fields.length > 1
                        ? remove(i)
                        : toast.error(
                            'В опросе должен остаться хотя бы один вопрос',
                          )
                    }
                  >
                    Удалить
                  </Button>
                </div>
                <Input
                  {...register(`questions.${i}.questionText`)}
                  placeholder="Текст вопроса"
                  maxLength={255}
                  required
                />
                <Select
                  className="mt-3"
                  {...register(`questions.${i}.answerType`)}
                >
                  <option value="single">Один вариант ответа</option>
                  <option value="multiple">Несколько вариантов ответа</option>
                  <option value="open">Развёрнутый ответ</option>
                </Select>
                {['single', 'multiple'].includes(types[i]?.answerType) && (
                  <Textarea
                    className="mt-3"
                    {...register(`questions.${i}.answerOptions`)}
                    placeholder="Варианты ответа, каждый с новой строки"
                    required
                  />
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              append({
                questionText: '',
                answerOptions: '',
                answerType: 'single',
              })
            }
          >
            Добавить вопрос
          </Button>
          <Button disabled={isSubmitting}>Создать опрос</Button>
        </div>
      </form>
    </Card>
  );
}
