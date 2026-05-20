import { api } from './api';
import type { User } from '@/types/auth.types';

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
}

export interface SendOtpResult {
  message: string;
  expires_in_seconds: number;
}

export const authService = {
  async sendOtp(mobile: string, countryCode: string = '+91'): Promise<SendOtpResult> {
    return api.post<SendOtpResult>('/auth/send-otp', { mobile, country_code: countryCode });
  },

  async verifyOtp(mobile: string, otp: string, countryCode: string = '+91'): Promise<AuthResponse> {
    return api.post<AuthResponse>('/auth/verify-otp', { mobile, otp, country_code: countryCode });
  },

  async getMe(): Promise<User> {
    return api.get<User>('/auth/me');
  },

  async refresh(refreshToken: string): Promise<AuthResponse> {
    return api.post<AuthResponse>('/auth/refresh', { refresh_token: refreshToken });
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout', {});
  },
};
