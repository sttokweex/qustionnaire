import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { SurveyTheme } from '../model/types';
export const useSurveyThemes = () =>
  useQuery({
    queryKey: ['surveyThemes'],
    queryFn: async ({ signal }) =>
      (await api.get<SurveyTheme[]>('/surveyThemes', { signal })).data,
  });
export function useAddSurveyThemeMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (data: { title: string }) =>
      (await api.post<SurveyTheme>('/addSurveyTheme', data)).data,
    onSuccess: () => client.invalidateQueries({ queryKey: ['surveyThemes'] }),
  });
}
