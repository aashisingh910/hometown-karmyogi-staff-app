import { api } from './api';
import type { Course } from '@/types/course.types';

export const courseService = {
  async getMyCourses(): Promise<Course[]> {
    return api.get<Course[]>('/courses/my');
  },

  async getCourse(id: string): Promise<Course> {
    return api.get<Course>(`/courses/${id}`);
  },

  async startCourse(id: string): Promise<Course> {
    return api.post<Course>(`/courses/${id}/start`, {});
  },

  async updateProgress(courseId: string, progressPercentage: number, status?: string): Promise<void> {
    await api.post(`/courses/${courseId}/progress`, { progress_percentage: progressPercentage, status });
  },
};
