import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { Survey } from '../model/types';
import { Question, CreateQuestion } from '@/entities/question/model/types';
import { Answer } from '@/entities/answer/model/types';

export interface SurveyResponse {
  survey: Survey;
  questions: Question[];
  answers: Answer[];
}
interface CreateSurvey {
  themeId: number;
  title: string;
  hidden: boolean;
  questions: CreateQuestion[];
}
interface Submission {
  surveyId: number;
  answers: { questionId: number; values: string[] }[];
}
export const useSurveysByTheme = (themeId: number) =>
  useQuery({
    queryKey: ['surveys', themeId],
    queryFn: async ({ signal }) =>
      (await api.post<Survey[]>('/surveys', { themeId }, { signal })).data,
  });
export const useGetQuestions = (surveyId: number) =>
  useQuery({
    queryKey: ['survey', surveyId],
    queryFn: async ({ signal }) =>
      (await api.post<SurveyResponse>('/survey', { surveyId }, { signal }))
        .data,
  });
export function useAddSurveyMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateSurvey) =>
      (await api.post<Survey>('/addSurvey', data)).data,
    onSuccess: () => client.invalidateQueries({ queryKey: ['surveys'] }),
  });
}
export function useSubmitSurveyMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (data: Submission) =>
      (await api.post<{ message: string }>('/endSurvey', data)).data,
    onSuccess: () => client.invalidateQueries({ queryKey: ['surveys'] }),
  });
}
export function useSetSurveyVisibilityMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (data: { surveyId: number; hidden: boolean }) =>
      (await api.post<{ hidden: boolean }>('/setVisibility', data)).data,
    onSuccess: () => client.invalidateQueries({ queryKey: ['surveys'] }),
  });
}
