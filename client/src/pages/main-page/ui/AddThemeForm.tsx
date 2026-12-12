import { errorMessage } from '@/shared/api/errors';
import { useForm, SubmitHandler } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useAddSurveyThemeMutation } from '@/entities/surveyTheme/api/queries';
import { Button, Card, Input } from '@/shared/ui';
interface FormValues {
  title: string;
}
export default function AddThemeForm({
  onThemeAdded,
}: {
  onThemeAdded: () => void;
}) {
  const mutation = useAddSurveyThemeMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();
  const submit: SubmitHandler<FormValues> = async (data) => {
    try {
      await mutation.mutateAsync(data);
      onThemeAdded();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };
  return (
    <Card>
      <h2 className="mb-4 text-lg font-medium">Добавить тему</h2>
      <form
        onSubmit={handleSubmit(submit)}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <Input
          {...register('title', { required: 'Укажите название темы' })}
          placeholder="Название темы"
          maxLength={255}
          aria-label="Название темы"
        />
        <Button disabled={mutation.isPending}>Добавить тему</Button>
      </form>
      {errors.title && (
        <p className="mt-2 text-sm text-red-700">{errors.title.message}</p>
      )}
    </Card>
  );
}
