import { api } from './api';
import type { Certificate } from '@/types/certificate.types';

export interface GenerateCertificatePayload {
  course_id: string;
  score: number;
  quiz_attempt_id?: string;
}

export const certificateService = {
  async getMyCertificates(): Promise<Certificate[]> {
    return api.get<Certificate[]>('/certificates/my');
  },

  async getCertificate(id: string): Promise<Certificate> {
    return api.get<Certificate>(`/certificates/${id}`);
  },

  async generate(payload: GenerateCertificatePayload): Promise<Certificate> {
    return api.post<Certificate>('/certificates/generate', payload);
  },

  async verify(code: string): Promise<{ valid: boolean; certificate?: Certificate }> {
    return api.get<{ valid: boolean; certificate?: Certificate }>(`/certificates/verify/${code}`);
  },
};
