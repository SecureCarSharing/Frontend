export type UserRole = 'ADMIN' | 'FM' | 'HR';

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
  name: string;
  surname: string;
  email: string;
  phone: string | null;
  roles?: UserRole[];
}

export interface UpdateProfileRequest {
  name: string;
  surname: string;
  phone?: string;
}

export interface AdminUser {
  id: number;
  name: string;
  surname: string;
  email: string;
  phone: string | null;
  is_active: boolean;
  roles: UserRole[];
}

export interface UpdateAdminUserRequest {
  is_active?: boolean;
  roles?: UserRole[];
}
