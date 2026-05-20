import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1';
const TOKEN_KEY = 'karmyogi_access_token';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: { field: string; message: string }[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function getToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (response.status === 401) {
    // Clear auth state and let the app handle redirect
    await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
    throw new ApiError(401, 'Session expired. Please log in again.');
  }

  let json: { success: boolean; message: string; data: T | null; errors?: { field: string; message: string }[] };
  try {
    json = await response.json();
  } catch {
    throw new ApiError(response.status, `Server error (${response.status})`);
  }

  if (!json.success || json.data === null) {
    throw new ApiError(response.status, json.message ?? 'Request failed', json.errors);
  }

  return json.data;
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),

  post: <T>(path: string, body: unknown) => {
    if (body instanceof FormData) {
      return request<T>(path, { method: 'POST', body });
    }
    return request<T>(path, { method: 'POST', body: JSON.stringify(body) });
  },

  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),

  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
