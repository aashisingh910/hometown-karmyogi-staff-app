import { api } from './api';
import type { Assignment } from '@/types/assignment.types';

export interface SubmitAssignmentPayload {
  comment: string;
  file_url?: string;
}

export const assignmentService = {
  async getMyAssignments(): Promise<Assignment[]> {
    return api.get<Assignment[]>('/assignments/my');
  },

  async getAssignment(id: string): Promise<Assignment> {
    return api.get<Assignment>(`/assignments/${id}`);
  },

  async submitAssignment(id: string, payload: SubmitAssignmentPayload): Promise<void> {
    await api.post(`/assignments/${id}/submit`, payload);
  },
};
