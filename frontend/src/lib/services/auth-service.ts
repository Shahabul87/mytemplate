/**
 * Auth Service Implementation - Infrastructure Layer
 *
 * This service implements the AuthServiceInterface and handles all authentication-related
 * API communications. It follows clean architecture by implementing domain interfaces.
 */

import type {
  AuthServiceInterface,
  UserEntity,
  UserLoginRequest,
  UserLoginResponse,
  UserRegistrationRequest,
} from '../../types/auth';

import { apiClient } from '../api/client';
import { endpointBuilders } from '../api/endpoints';

class AuthService implements AuthServiceInterface {
  async login(credentials: UserLoginRequest): Promise<UserLoginResponse> {
    const response = await apiClient.post<UserLoginResponse>(
      endpointBuilders.loginUser(),
      credentials
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Login failed');
    }

    // Set auth token for subsequent requests
    apiClient.setAuthToken(response.data.accessToken);

    return response.data;
  }

  async register(data: UserRegistrationRequest): Promise<UserEntity> {
    const response = await apiClient.post<UserEntity>(
      endpointBuilders.registerUser(),
      data
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Registration failed');
    }

    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post(endpointBuilders.logoutUser());
    } finally {
      // Always clear the auth token, even if logout request fails
      apiClient.clearAuthToken();
    }
  }

  async refreshToken(token: string): Promise<UserLoginResponse> {
    const response = await apiClient.post<UserLoginResponse>(
      endpointBuilders.refreshUserToken(),
      { refreshToken: token }
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Token refresh failed');
    }

    // Update auth token for subsequent requests
    apiClient.setAuthToken(response.data.accessToken);

    return response.data;
  }

  async getCurrentUser(): Promise<UserEntity> {
    const response = await apiClient.get<UserEntity>(
      endpointBuilders.getUserProfile()
    );

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to get user profile');
    }

    return response.data;
  }

  async verifyEmail(token: string): Promise<void> {
    const response = await apiClient.post(
      endpointBuilders.verifyUserEmail(token)
    );

    if (!response.success) {
      throw new Error(response.error?.message || 'Email verification failed');
    }
  }

  async requestPasswordReset(email: string): Promise<void> {
    const response = await apiClient.post(
      endpointBuilders.resetUserPassword(),
      { email }
    );

    if (!response.success) {
      throw new Error(response.error?.message || 'Password reset request failed');
    }
  }
}

// Export singleton instance
export const authService = new AuthService();

// Factory function for testing with dependency injection
export function createAuthService(): AuthServiceInterface {
  return new AuthService();
}

// Auth storage implementation for token management
class AuthStorage {
  private readonly TOKEN_KEY = 'taxomind_access_token';
  private readonly REFRESH_TOKEN_KEY = 'taxomind_refresh_token';
  private readonly USER_KEY = 'taxomind_user';

  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(this.TOKEN_KEY);
  }

  setToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  setRefreshToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.REFRESH_TOKEN_KEY, token);
  }

  clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
  }

  getUser(): UserEntity | null {
    if (typeof window === 'undefined') return null;
    const userData = localStorage.getItem(this.USER_KEY);
    return userData ? JSON.parse(userData) : null;
  }

  setUser(user: UserEntity): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  clearUser(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.USER_KEY);
  }
}

export const authStorage = new AuthStorage();

// Auto-configure API client with stored token on initialization
if (typeof window !== 'undefined') {
  const token = authStorage.getToken();
  if (token) {
    apiClient.setAuthToken(token);
  }
}