export type UserRole =
  | 'STORE_STAFF'
  | 'STORE_MANAGER'
  | 'REGIONAL_MANAGER'
  | 'HEAD_OFFICE_ADMIN'
  | 'SUPER_ADMIN';

export interface User {
  id: string;
  employee_code: string;
  full_name: string;
  mobile: string;
  email?: string;
  role: UserRole;
  store_id: string;
  store_name: string;
  region_id: string;
  designation: string;
  department: string;
  profile_photo_url?: string;
  date_of_joining: string;
  status: 'active' | 'inactive';
}

export interface AuthState {
  user: User | null;
  access_token: string | null;
  refresh_token: string | null;
  is_authenticated: boolean;
}

export interface OtpSendRequest {
  mobile: string;
  country_code: string;
}

export interface OtpVerifyRequest {
  mobile: string;
  country_code: string;
  otp: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    access_token: string;
    refresh_token: string;
  } | null;
  errors: null | { field: string; message: string }[];
}
