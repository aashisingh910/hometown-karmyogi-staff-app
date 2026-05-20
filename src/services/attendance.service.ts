import { api } from './api';
import type { AttendanceRecord } from '@/types/attendance.types';

export interface CheckInPayload {
  latitude: number;
  longitude: number;
  accuracy?: number;
  device_id?: string;
  device_model?: string;
}

export interface CheckOutPayload {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface TodayAttendance {
  checked_in: boolean;
  checked_out: boolean;
  check_in_time: string | null;
  check_out_time: string | null;
  distance_meters: number | null;
  status: string | null;
  store: {
    id: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    geofence_radius_meters: number;
  } | null;
}

export const attendanceService = {
  async checkIn(payload: CheckInPayload): Promise<AttendanceRecord> {
    return api.post<AttendanceRecord>('/attendance/check-in', payload);
  },

  async checkOut(payload: CheckOutPayload): Promise<AttendanceRecord> {
    return api.post<AttendanceRecord>('/attendance/check-out', payload);
  },

  async getToday(): Promise<TodayAttendance> {
    return api.get<TodayAttendance>('/attendance/today');
  },

  async getHistory(): Promise<AttendanceRecord[]> {
    return api.get<AttendanceRecord[]>('/attendance/history');
  },
};
