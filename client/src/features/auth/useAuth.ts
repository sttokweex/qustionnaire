import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { setAuthFailureHandler } from '@/shared/api/client';
import { refreshSession } from './api/auth';

export default function useAuth() {
  const queryClient = useQueryClient();
  useEffect(() => {
    // Remove credentials and unscoped drafts left by the old client.
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('userAnswers');
    } catch {
      /* Storage may be disabled. */
    }
    setAuthFailureHandler(() => {
      void queryClient.cancelQueries();
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== 'user',
      });
      queryClient.setQueryData(['user'], null);
    });
    return () => setAuthFailureHandler(() => {});
  }, [queryClient]);
  return useQuery({
    queryKey: ['user'],
    queryFn: refreshSession,
    staleTime: Infinity,
    retry: false,
  });
}
