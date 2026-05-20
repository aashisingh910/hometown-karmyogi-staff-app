import { api } from './api';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  created_at: string;
}

export const notificationService = {
  async getMyNotifications(): Promise<AppNotification[]> {
    return api.get<AppNotification[]>('/notifications/my');
  },

  async markRead(id: string): Promise<void> {
    await api.post(`/notifications/${id}/read`, {});
  },

  async markAllRead(): Promise<void> {
    await api.post('/notifications/mark-all-read', {});
  },
};
