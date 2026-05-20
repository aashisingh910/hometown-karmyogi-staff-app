export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half_day' | 'on_leave';
export type CheckStatus = 'success' | 'outside_geofence' | 'error' | 'duplicate';

export interface AttendanceRecord {
  id: string;
  date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  check_in_status: CheckStatus;
  check_out_status: CheckStatus | null;
  check_in_distance_meters: number | null;
  store_name: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface AttendanceToday {
  date: string;
  checked_in: boolean;
  checked_out: boolean;
  check_in_time: string | null;
  check_out_time: string | null;
  store: {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
    geofence_radius_meters: number;
    address: string;
  } | null;
}

export interface CheckInRequest {
  latitude: number;
  longitude: number;
  accuracy: number;
  device_id: string;
}

export interface MonthlySummary {
  month: string;
  year: number;
  total_days: number;
  present: number;
  absent: number;
  late: number;
  half_day: number;
  on_leave: number;
  attendance_percentage: number;
}
