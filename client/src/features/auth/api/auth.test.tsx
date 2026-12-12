// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { publicApi } from '@/shared/api/client';
import useAuth from '../useAuth';
import { useLoginMutation, useLogoutMutation } from './auth';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});
it('updates active session observers on login and logout and clears private cached data', async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  client.setQueryData(['user'], null);
  client.setQueryData(['survey', 1], { private: true });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(
    () => ({
      auth: useAuth(),
      login: useLoginMutation(),
      logout: useLogoutMutation(),
    }),
    { wrapper },
  );
  const user = { id: 1, username: 'test', role: 'user' };
  vi.spyOn(publicApi, 'post').mockResolvedValue({
    data: { user, accessToken: 'token' },
  });
  await act(async () => {
    await result.current.login.mutateAsync({
      username: 'test',
      password: 'password',
    });
  });
  await waitFor(() => expect(result.current.auth.data).toEqual(user));
  expect(client.getQueryData(['survey', 1])).toBeUndefined();
  localStorage.setItem('survey-draft:1:1', 'private');
  localStorage.setItem('unrelated-setting', 'keep');
  await act(async () => {
    await result.current.logout.mutateAsync();
  });
  await waitFor(() => expect(result.current.auth.data).toBeNull());
  expect(localStorage.getItem('survey-draft:1:1')).toBeNull();
  expect(localStorage.getItem('unrelated-setting')).toBe('keep');
  client.clear();
});
