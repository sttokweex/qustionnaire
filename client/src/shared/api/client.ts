import axios, { InternalAxiosRequestConfig } from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';
export const publicApi = axios.create({ baseURL, withCredentials: true });
export const api = axios.create({ baseURL, withCredentials: true });
let accessToken: string | null = null;
let refresh: (() => Promise<void>) | undefined;
let pendingRefresh: Promise<void> | null = null;
let onAuthFailure = () => {};
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};
export const configureRefresh = (handler: () => Promise<void>) => {
  refresh = handler;
};
export const setAuthFailureHandler = (handler: () => void) => {
  onAuthFailure = handler;
};
async function renew() {
  if (!pendingRefresh) {
    pendingRefresh = Promise.resolve()
      .then(() => {
        if (!refresh) throw new Error('Session refresh is not configured');
        return refresh();
      })
      .catch((error: unknown) => {
        accessToken = null;
        onAuthFailure();
        throw error;
      })
      .finally(() => {
        pendingRefresh = null;
      });
  }
  return pendingRefresh;
}
api.interceptors.request.use((config) => {
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`);
  else config.headers.delete('Authorization');
  return config;
});
type RetryConfig = InternalAxiosRequestConfig & { retried?: boolean };
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (
      !axios.isAxiosError(error) ||
      error.response?.status !== 401 ||
      !error.config
    )
      throw error;
    const config = error.config as RetryConfig;
    if (config.retried) throw error;
    config.retried = true;
    // Another request may already have renewed this token.
    if (
      !accessToken ||
      config.headers.get('Authorization') === `Bearer ${accessToken}`
    )
      await renew();
    return api(config);
  },
);
