import { Button } from '@/shared/ui';

export default function ToggleFormButton({
  isLogin,
  setIsLogin,
  disabled,
}: {
  isLogin: boolean;
  setIsLogin: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-1 text-sm text-[var(--secondary)]">
      <span>{isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}</span>
      <Button
        type="button"
        variant="ghost"
        disabled={disabled}
        className="min-h-8 px-2 text-[var(--accent)]"
        onClick={() => setIsLogin(!isLogin)}
      >
        {isLogin ? 'Зарегистрироваться' : 'Войти'}
      </Button>
    </div>
  );
}
