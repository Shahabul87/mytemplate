/**
 * Shared User Types
 *
 * This file contains TypeScript type definitions that mirror the backend User domain entity.
 * These types ensure consistency between frontend and backend representations.
 */

export interface UserEntity {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
}

export interface UpdatePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UserLoginRequest {
  email: string;
  password: string;
}

export interface UserLoginResponse {
  user: UserEntity;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  expiresIn: number;
}

export interface UserRegistrationRequest {
  email: string;
  name: string;
  password: string;
  confirmPassword: string;
}

export interface EmailVerificationRequest {
  token: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirmRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

// User status types
export type UserStatus = 'active' | 'inactive' | 'pending_verification' | 'suspended';

// User role types (if implementing RBAC)
export type UserRole = 'user' | 'premium' | 'admin';

// Extended user interface with additional frontend-specific fields
export interface UserProfile extends UserEntity {
  lastLoginAt?: string;
  profileImageUrl?: string;
  preferences?: UserPreferences;
  subscription?: UserSubscription;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  defaultAiModel?: string;
}

export interface UserSubscription {
  plan: 'free' | 'premium' | 'enterprise';
  status: 'active' | 'cancelled' | 'expired';
  expiresAt?: string;
  tokensUsed: number;
  tokensLimit: number;
}

// API response wrapper types
export interface UserResponse {
  success: boolean;
  data: UserEntity;
  message?: string;
}

export interface UsersResponse {
  success: boolean;
  data: UserEntity[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message?: string;
}

// Form validation types
export interface UserValidationErrors {
  email?: string[];
  name?: string[];
  password?: string[];
  confirmPassword?: string[];
  general?: string[];
}

// Auth context types
export interface AuthState {
  user: UserEntity | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthActions {
  login: (credentials: UserLoginRequest) => Promise<void>;
  register: (data: UserRegistrationRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateProfile: (data: UpdateUserRequest) => Promise<void>;
  changePassword: (data: UpdatePasswordRequest) => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (data: PasswordResetConfirmRequest) => Promise<void>;
}