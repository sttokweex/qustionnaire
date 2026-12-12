// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { publicApi } from '@/shared/api/client';
import AuthPage from './AuthPage';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderForm() {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AuthPage />
    </QueryClientProvider>,
  );
  return client;
}
function fill(username = 'test_user', password = 'valid-password') {
  fireEvent.change(screen.getByLabelText('Имя пользователя'), {
    target: { value: username },
  });
  fireEvent.change(screen.getByLabelText('Пароль'), {
    target: { value: password },
  });
}
it('submits the actual input values and establishes the session', async () => {
  const user = { id: 1, username: 'test_user', role: 'user' };
  const post = vi
    .spyOn(publicApi, 'post')
    .mockResolvedValue({ data: { user, accessToken: 'access' } });
  const client = renderForm();
  fill();
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
  await waitFor(() =>
    expect(post).toHaveBeenCalledWith('/login', {
      username: 'test_user',
      password: 'valid-password',
    }),
  );
  await waitFor(() => expect(client.getQueryData(['user'])).toEqual(user));
});

it('shows required errors, highlights fields and focuses the first invalid input', async () => {
  const post = vi.spyOn(publicApi, 'post');
  renderForm();
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
  expect(await screen.findByText('Введите имя пользователя.')).toBeTruthy();
  expect(screen.getByText('Введите пароль.')).toBeTruthy();
  expect(
    screen.getByLabelText('Имя пользователя').getAttribute('aria-invalid'),
  ).toBe('true');
  expect(document.activeElement).toBe(
    screen.getByLabelText('Имя пользователя'),
  );
  expect(post).not.toHaveBeenCalled();
});

it('validates registration on blur and clears errors as the user corrects them', async () => {
  const post = vi.spyOn(publicApi, 'post');
  renderForm();
  fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));
  fill('тест', 'short');
  fireEvent.blur(screen.getByLabelText('Имя пользователя'));
  fireEvent.blur(screen.getByLabelText('Пароль'));
  expect(await screen.findByText(/Используйте латинские буквы/)).toBeTruthy();
  expect(
    await screen.findByText('Придумайте пароль не короче 8 символов.'),
  ).toBeTruthy();
  fill();
  await waitFor(() => expect(screen.queryAllByRole('alert')).toHaveLength(0));
  expect(post).not.toHaveBeenCalled();
});

it('submits registration with trimmed username and unchanged password', async () => {
  const post = vi
    .spyOn(publicApi, 'post')
    .mockResolvedValue({ data: { user: { id: 2 }, accessToken: 'access' } });
  renderForm();
  fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));
  fill('  test_user  ', ' password with spaces ');
  fireEvent.click(screen.getByRole('button', { name: 'Создать аккаунт' }));
  await waitFor(() =>
    expect(post).toHaveBeenCalledWith('/registration', {
      username: 'test_user',
      password: ' password with spaces ',
    }),
  );
});

it('rejects passwords that exceed the server UTF-8 byte limit', async () => {
  const post = vi.spyOn(publicApi, 'post');
  renderForm();
  fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));
  fill('test_user', 'я'.repeat(37));
  fireEvent.click(screen.getByRole('button', { name: 'Создать аккаунт' }));
  expect(await screen.findByText(/Пароль слишком длинный/)).toBeTruthy();
  expect(post).not.toHaveBeenCalled();
});

it('toggles password visibility using an icon without submitting or changing the password', () => {
  const post = vi.spyOn(publicApi, 'post');
  renderForm();
  fill();
  const eye = screen.getByRole('button', { name: 'Показать пароль' });
  expect(eye.textContent).toBe('');
  expect(eye.querySelector('svg')).toBeTruthy();
  fireEvent.click(eye);
  expect(screen.getByLabelText('Пароль').getAttribute('type')).toBe('text');
  fireEvent.click(screen.getByRole('button', { name: 'Скрыть пароль' }));
  expect(screen.getByLabelText('Пароль').getAttribute('type')).toBe('password');
  expect((screen.getByLabelText('Пароль') as HTMLInputElement).value).toBe(
    'valid-password',
  );
  expect(post).not.toHaveBeenCalled();
});

it('marks a taken username inline and resets errors and password when switching modes', async () => {
  vi.spyOn(publicApi, 'post').mockRejectedValue({
    isAxiosError: true,
    response: { status: 409 },
  });
  renderForm();
  fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));
  fill();
  fireEvent.click(screen.getByRole('button', { name: 'Создать аккаунт' }));
  expect(await screen.findByText(/Это имя уже занято/)).toBeTruthy();
  expect(
    screen.getByLabelText('Имя пользователя').getAttribute('aria-invalid'),
  ).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'Показать пароль' }));
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
  expect(screen.queryAllByRole('alert')).toHaveLength(0);
  expect(
    (screen.getByLabelText('Имя пользователя') as HTMLInputElement).value,
  ).toBe('test_user');
  expect((screen.getByLabelText('Пароль') as HTMLInputElement).value).toBe('');
  expect(screen.getByLabelText('Пароль').getAttribute('type')).toBe('password');
});

it('shows incorrect credentials, preserves values and allows retry after editing', async () => {
  const post = vi
    .spyOn(publicApi, 'post')
    .mockRejectedValueOnce({ isAxiosError: true, response: { status: 401 } })
    .mockResolvedValueOnce({
      data: { user: { id: 1 }, accessToken: 'access' },
    });
  renderForm();
  fill('test_user', 'short');
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
  expect(
    await screen.findByText(/Неверное имя пользователя или пароль/),
  ).toBeTruthy();
  expect(screen.getByLabelText('Пароль').getAttribute('aria-invalid')).toBe(
    'true',
  );
  expect((screen.getByLabelText('Пароль') as HTMLInputElement).value).toBe(
    'short',
  );
  fill();
  await waitFor(() => expect(screen.queryAllByRole('alert')).toHaveLength(0));
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
  await waitFor(() => expect(post).toHaveBeenCalledTimes(2));
});

it.each([
  [undefined, 'Не удалось связаться с сервером'],
  [500, 'Сервис временно недоступен'],
  [429, 'Слишком много попыток'],
  [403, 'Вход с этого адреса недоступен'],
])(
  'explains request failure %s without losing entered values',
  async (status, message) => {
    vi.spyOn(publicApi, 'post').mockRejectedValue({
      isAxiosError: true,
      response: status ? { status } : undefined,
    });
    renderForm();
    fill();
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    expect(await screen.findByText(new RegExp(message))).toBeTruthy();
    expect(
      (screen.getByLabelText('Имя пользователя') as HTMLInputElement).value,
    ).toBe('test_user');
    expect((screen.getByLabelText('Пароль') as HTMLInputElement).value).toBe(
      'valid-password',
    );
  },
);

it('disables submission and mode switching while a request is pending', async () => {
  let rejectRequest!: (error: unknown) => void;
  const post = vi.spyOn(publicApi, 'post').mockImplementation(
    () =>
      new Promise((_resolve, reject) => {
        rejectRequest = reject;
      }),
  );
  renderForm();
  fill();
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
  const submit = await screen.findByRole('button', { name: 'Входим…' });
  expect((submit as HTMLButtonElement).disabled).toBe(true);
  expect(
    (
      screen.getByRole('button', {
        name: 'Зарегистрироваться',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  fireEvent.click(submit);
  expect(post).toHaveBeenCalledTimes(1);
  rejectRequest({ isAxiosError: true });
  expect(await screen.findByText(/Не удалось связаться/)).toBeTruthy();
  await waitFor(() =>
    expect(
      (
        screen.getByRole('button', {
          name: 'Войти',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(false),
  );
});
