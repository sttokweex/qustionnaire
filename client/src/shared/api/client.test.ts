import { AxiosError, AxiosHeaders } from 'axios';
import { afterEach, expect, it, vi } from 'vitest';
import {
  api,
  configureRefresh,
  setAccessToken,
  setAuthFailureHandler,
} from './client';
const originalAdapter = api.defaults.adapter;
afterEach(() => {
  api.defaults.adapter = originalAdapter;
  setAccessToken(null);
  setAuthFailureHandler(() => {});
});
it('coalesces concurrent 401 responses into one refresh and retries both requests', async () => {
  setAccessToken('old');
  const refresh = vi.fn(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
    setAccessToken('new');
  });
  configureRefresh(refresh);
  api.defaults.adapter = async (config) => {
    const response = {
      status: 401,
      statusText: 'Unauthorized',
      headers: new AxiosHeaders(),
      config,
      data: {},
    };
    if (config.headers.get('Authorization') !== 'Bearer new')
      throw new AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        response,
      );
    return { ...response, status: 200, data: 'ok' };
  };
  const responses = await Promise.all([api.get('/one'), api.get('/two')]);
  expect(responses.map((response) => response.data)).toEqual(['ok', 'ok']);
  expect(refresh).toHaveBeenCalledTimes(1);
});
it('does not loop when refresh fails', async () => {
  const failed = vi.fn();
  const refresh = vi.fn(async () => {
    throw new Error('expired');
  });
  configureRefresh(refresh);
  setAuthFailureHandler(failed);
  api.defaults.adapter = async (config) => {
    throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, undefined, {
      status: 401,
      statusText: '',
      headers: new AxiosHeaders(),
      config,
      data: {},
    });
  };
  await expect(api.get('/private')).rejects.toThrow('expired');
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(failed).toHaveBeenCalledTimes(1);
});
