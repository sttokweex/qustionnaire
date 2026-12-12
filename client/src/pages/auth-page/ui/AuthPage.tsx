import axios from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import {
  useLoginMutation,
  useRegistrationMutation,
} from '@/features/auth/api/auth';
import ToggleFormButton from './ToggleFormButton';
import { Button, Input, Card } from '@/shared/ui';

interface FormData {
  username: string;
  password: string;
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    mode: 'onTouched',
    defaultValues: { username: '', password: '' },
  });
  const login = useLoginMutation();
  const registration = useRegistrationMutation();
  const pending = isSubmitting || login.isPending || registration.isPending;

  const switchMode = (value: boolean) => {
    if (pending) return;
    reset({ username: getValues('username'), password: '' });
    setShowPassword(false);
    setCapsLock(false);
    setIsLogin(value);
  };

  const submit = async (data: FormData) => {
    clearErrors('root');
    try {
      if (isLogin) {
        await login.mutateAsync(data);
        toast.success('Вы вошли в аккаунт');
      } else {
        await registration.mutateAsync(data);
        toast.success('Аккаунт создан');
      }
    } catch (error: unknown) {
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;
      if (status === 409 && !isLogin) {
        setError(
          'username',
          {
            type: 'server',
            message:
              'Это имя уже занято. Выберите другое или войдите в свой аккаунт.',
          },
          { shouldFocus: true },
        );
        return;
      }
      if (status === 401 && isLogin) {
        setError('username', { type: 'credentials' });
        setError('password', { type: 'credentials' }, { shouldFocus: true });
      }
      const message =
        status === 401 && isLogin
          ? 'Неверное имя пользователя или пароль. Проверьте раскладку и попробуйте ещё раз.'
          : status === 429
            ? 'Слишком много попыток. Подождите немного и попробуйте снова.'
            : status === 403
              ? 'Вход с этого адреса недоступен. Откройте сайт по адресу, указанному при запуске проекта.'
              : status === 400
                ? 'Не удалось принять данные. Проверьте имя пользователя и пароль.'
                : status && status >= 500
                  ? 'Сервис временно недоступен. Попробуйте ещё раз чуть позже.'
                  : 'Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.';
      setError('root.server', { message });
    }
  };

  const clearServerErrors = () => {
    clearErrors('root');
    for (const field of ['username', 'password'] as const) {
      if (
        errors[field]?.type === 'credentials' ||
        errors[field]?.type === 'server'
      )
        clearErrors(field);
    }
  };

  const usernameField = register('username', {
    setValueAs: (value: string) => value.trim(),
    required: 'Введите имя пользователя.',
    maxLength: {
      value: 64,
      message: 'Имя должно быть не длиннее 64 символов.',
    },
    pattern: {
      value: /^[a-zA-Z0-9_.-]+$/,
      message:
        'Используйте латинские буквы, цифры, точку, дефис или подчёркивание. Без пробелов.',
    },
  });

  const passwordField = register('password', {
    required: 'Введите пароль.',
    validate: {
      minLength: (value) =>
        isLogin ||
        [...value].length >= 8 ||
        'Придумайте пароль не короче 8 символов.',
      maxBytes: (value) =>
        new TextEncoder().encode(value).length <= 72 ||
        'Пароль слишком длинный. Максимум — 72 байта: до 72 латинских букв или 36 русских.',
    },
  });

  return (
    <main className="grid min-h-screen place-items-center px-4 py-8 sm:px-6 sm:py-12">
      <Card className="w-full max-w-md">
        <a href="/" className="text-sm font-medium text-[var(--accent)]">
          Опросник
        </a>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">
          {isLogin ? 'Вход' : 'Регистрация'}
        </h1>
        <p className="mb-7 mt-2 text-sm leading-6 text-[var(--secondary)]">
          {isLogin
            ? 'Войдите, чтобы продолжить'
            : 'Создайте аккаунт, чтобы участвовать в опросах'}
        </p>
        <form
          noValidate
          onSubmit={handleSubmit(submit)}
          onChange={clearServerErrors}
          aria-busy={pending}
        >
          <fieldset disabled={pending} className="grid min-w-0 gap-5">
            <legend className="sr-only">
              {isLogin ? 'Данные для входа' : 'Данные для регистрации'}
            </legend>
            <div className="grid gap-2">
              <label htmlFor="auth-username" className="text-sm font-medium">
                Имя пользователя
              </label>
              <Input
                id="auth-username"
                {...usernameField}
                required
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Например, alex_ivanov"
                aria-invalid={Boolean(errors.username)}
                aria-describedby={`username-hint${errors.username?.message ? ' username-error' : ''}`}
              />
              <p
                id="username-hint"
                className="text-xs leading-5 text-[var(--secondary)]"
              >
                Латинские буквы, цифры и символы . _ - · до 64 символов
              </p>
              {errors.username?.message && (
                <p
                  id="username-error"
                  role="alert"
                  className="text-sm leading-5 text-red-700"
                >
                  {errors.username.message}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <label htmlFor="auth-password" className="text-sm font-medium">
                Пароль
              </label>
              <div className="relative">
                <Input
                  id="auth-password"
                  {...passwordField}
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  autoCapitalize="none"
                  spellCheck={false}
                  className="pr-12"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    `${!isLogin ? 'password-hint ' : ''}${errors.password?.message ? 'password-error ' : ''}${capsLock ? 'caps-lock' : ''}`.trim() ||
                    undefined
                  }
                  onKeyDown={(event) =>
                    setCapsLock(event.getModifierState('CapsLock'))
                  }
                  onKeyUp={(event) =>
                    setCapsLock(event.getModifierState('CapsLock'))
                  }
                  onBlur={(event) => {
                    void passwordField.onBlur(event);
                    setCapsLock(false);
                  }}
                />
                <button
                  type="button"
                  aria-label={
                    showPassword ? 'Скрыть пароль' : 'Показать пароль'
                  }
                  title={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  aria-controls="auth-password"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-[var(--control-radius)] text-[var(--secondary)] hover:text-[var(--foreground)] disabled:opacity-50"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {showPassword ? (
                      <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.7 10.7 0 0 1 12 5c7 0 10 7 10 7a17 17 0 0 1-3.1 4.1M6.2 6.2A18 18 0 0 0 2 12s3 7 10 7a10.7 10.7 0 0 0 5.8-1.8" />
                    ) : (
                      <>
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
              {!isLogin && (
                <p
                  id="password-hint"
                  className="text-xs leading-5 text-[var(--secondary)]"
                >
                  От 8 символов. Можно использовать буквы, цифры и специальные
                  символы.
                </p>
              )}
              {capsLock && (
                <p
                  id="caps-lock"
                  role="status"
                  className="text-sm text-amber-800"
                >
                  Включён Caps Lock.
                </p>
              )}
              {errors.password?.message && (
                <p
                  id="password-error"
                  role="alert"
                  className="text-sm leading-5 text-red-700"
                >
                  {errors.password.message}
                </p>
              )}
            </div>
            {errors.root?.server?.message && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm leading-6 text-red-800"
              >
                {errors.root.server.message}
              </div>
            )}
            <Button type="submit" className="mt-1 w-full" disabled={pending}>
              {pending
                ? isLogin
                  ? 'Входим…'
                  : 'Создаём аккаунт…'
                : isLogin
                  ? 'Войти'
                  : 'Создать аккаунт'}
            </Button>
          </fieldset>
        </form>
        <ToggleFormButton
          isLogin={isLogin}
          setIsLogin={switchMode}
          disabled={pending}
        />
      </Card>
    </main>
  );
}
