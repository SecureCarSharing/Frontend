export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  surname: string;
  email: string;
  phone: string;
  password1: string;
  password2: string;
}

export interface AuthTokenResponse {
  key: string;
}

export interface UserProfile {
  pk: number;
  name: string;
  surname: string;
  email: string;
  phone: string | null;
}

export interface UpdateProfileRequest {
  name: string;
  surname: string;
  phone?: string;
}
