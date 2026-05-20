import { api } from './api';

export interface UploadedDoc {
  id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  file_url: string;
  upload_status: 'uploading' | 'uploaded' | 'error';
  approval_status: 'pending' | 'approved' | 'rejected';
  uploaded_at: string;
}

export const documentService = {
  async getMyDocuments(): Promise<UploadedDoc[]> {
    return api.get<UploadedDoc[]>('/documents/my');
  },

  async uploadDocument(formData: FormData): Promise<UploadedDoc> {
    return api.post<UploadedDoc>('/documents/upload', formData);
  },

  async deleteDocument(id: string): Promise<void> {
    await api.delete(`/documents/${id}`);
  },
};
