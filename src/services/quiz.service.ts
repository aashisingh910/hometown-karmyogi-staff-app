import { api } from './api';
import type { Quiz } from '@/types/quiz.types';

export interface QuizSubmitPayload {
  answers: Record<string, string>;
  time_taken_seconds?: number;
}

export interface QuizResult {
  attempt_id: string;
  quiz_id: string;
  score: number;
  total_marks: number;
  percentage: number;
  passed: boolean;
  attempt_number: number;
  submitted_at: string;
}

export const quizService = {
  async getMyQuizzes(): Promise<Quiz[]> {
    return api.get<Quiz[]>('/quizzes/my');
  },

  async getQuiz(id: string): Promise<Quiz> {
    return api.get<Quiz>(`/quizzes/${id}`);
  },

  async submitQuiz(quizId: string, payload: QuizSubmitPayload): Promise<QuizResult> {
    return api.post<QuizResult>(`/quizzes/${quizId}/submit`, payload);
  },

  async getResult(quizId: string): Promise<QuizResult> {
    return api.get<QuizResult>(`/quizzes/${quizId}/result`);
  },
};
