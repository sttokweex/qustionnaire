import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  configureRefresh,
  publicApi,
  setAccessToken,
} from '@/shared/api/client';
import { UserData } from '@/entities/user/model/types';

interface Credentials {
  username: string;
  password: string;
}
interface AuthResponse {
  accessToken: string;
  user: UserData;
}
let sessionVersion = 0;
let refreshPromise: Promise<UserData | null> | null = null;
export function refreshSession(): Promise<UserData | null> {
  if (!refreshPromise) {
    const version = sessionVersion;
    refreshPromise = publicApi
      .post<AuthResponse>('/refresh')
      .then(({ data }) => {
        if (version !== sessionVersion) return null;
        setAccessToken(data.accessToken);
        return data.user;
      })
      .catch((error: unknown) => {
        if (version === sessionVersion) setAccessToken(null);
        if (axios.isAxiosError(error) && error.response?.status === 401)
          return null;
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}
configureRefresh(async () => {
  if (!(await refreshSession())) throw new Error('Please sign in again');
});
function useCredentialsMutation(path: '/login' | '/registration') {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (credentials: Credentials) => {
      sessionVersion += 1;
      return (await publicApi.post<AuthResponse>(path, credentials)).data;
    },
    onSuccess: async (data) => {
      await queryClient.cancelQueries();
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== 'user',
      });
      setAccessToken(data.accessToken);
      queryClient.setQueryData(['user'], data.user);
    },
  });
}
export const useLoginMutation = () => useCredentialsMutation('/login');
export const useRegistrationMutation = () =>
  useCredentialsMutation('/registration');
export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      sessionVersion += 1;
      // Let an existing refresh finish before clearing its cookie on the server.
      await refreshPromise?.catch(() => undefined);
      await publicApi.post('/logout');
    },
    onSuccess: async () => {
      await queryClient.cancelQueries();
      setAccessToken(null);
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== 'user',
      });
      queryClient.setQueryData(['user'], null);
      try {
        for (const key of Object.keys(localStorage)) {
          if (key.startsWith('survey-draft:')) localStorage.removeItem(key);
        }
      } catch {
        /* Storage may be disabled. */
      }
    },
  });
}
