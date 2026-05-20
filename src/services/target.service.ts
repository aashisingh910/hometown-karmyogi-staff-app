import { api } from './api';
import type { Target } from '@/types/target.types';

export const targetService = {
  async getMyTargets(): Promise<Target[]> {
    return api.get<Target[]>('/targets/my');
  },

  async getWeeklyTargets(): Promise<Target[]> {
    return api.get<Target[]>('/targets/my/weekly');
  },

  async getMonthlyTargets(): Promise<Target[]> {
    return api.get<Target[]>('/targets/my/monthly');
  },

  async getYearlyTargets(): Promise<Target[]> {
    return api.get<Target[]>('/targets/my/yearly');
  },
};
