/**
 * Auth Store Tests
 *
 * Comprehensive test suite for the authentication store following clean architecture.
 * Tests state management, use cases, and error handling.
 */

import { renderHook, act } from '@testing-library/react';
import { useAuthStore } from '../auth-store';
import { mockApiClient, testDataFactories } from '@/lib/test-utils';

// Mock the API client
jest.mock('@/lib/api/client', () => ({
  apiClient: mockApiClient,
}));

// Mock localStorage for persistence
const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

describe('Auth Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    useAuthStore.getState().reset();
    jest.clearAllMocks();
  });

  // Initial state tests
  describe('Initial State', () => {
    it('has correct initial state', () => {
      const { result } = renderHook(() => useAuthStore());

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('loads persisted auth state from localStorage', () => {
      const mockUser = testDataFactories.user();
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
        state: { user: mockUser, isAuthenticated: true },
        version: 0,
      }));

      const { result } = renderHook(() => useAuthStore());

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });
  });

  // Login use case tests
  describe('Login Use Case', () => {
    it('successfully logs in user', async () => {
      const mockUser = testDataFactories.user();
      const mockResponse = testDataFactories.apiResponse({
        user: mockUser,
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
      });

      mockApiClient.post.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(mockApiClient.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('handles login failure', async () => {
      const mockResponse = testDataFactories.apiResponse(null, false);
      mockApiClient.post.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login('test@example.com', 'wrongpassword');
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBe('Test error message');
    });

    it('sets loading state during login', async () => {
      const mockResponse = testDataFactories.apiResponse({
        user: testDataFactories.user(),
        access_token: 'token',
        refresh_token: 'refresh',
      });

      let resolvePromise: (value: any) => void;
      const pendingPromise = new Promise(resolve => {
        resolvePromise = resolve;
      });

      mockApiClient.post.mockReturnValue(pendingPromise);

      const { result } = renderHook(() => useAuthStore());

      // Start login
      act(() => {
        result.current.login('test@example.com', 'password123');
      });

      // Check loading state
      expect(result.current.isLoading).toBe(true);

      // Complete login
      await act(async () => {
        resolvePromise(mockResponse);
        await pendingPromise;
      });

      expect(result.current.isLoading).toBe(false);
    });

    it('validates email format', async () => {
      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login('invalid-email', 'password123');
      });

      expect(result.current.error).toContain('Invalid email');
      expect(mockApiClient.post).not.toHaveBeenCalled();
    });

    it('validates password length', async () => {
      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login('test@example.com', '123');
      });

      expect(result.current.error).toContain('Password must be at least');
      expect(mockApiClient.post).not.toHaveBeenCalled();
    });
  });

  // Register use case tests
  describe('Register Use Case', () => {
    it('successfully registers user', async () => {
      const mockUser = testDataFactories.user();
      const mockResponse = testDataFactories.apiResponse({
        user: mockUser,
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
      });

      mockApiClient.post.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.register(
          'test@example.com',
          'password123',
          'Test User',
          'testuser'
        );
      });

      expect(mockApiClient.post).toHaveBeenCalledWith('/auth/register', {
        email: 'test@example.com',
        password: 'password123',
        full_name: 'Test User',
        username: 'testuser',
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('handles registration validation errors', async () => {
      const mockResponse = testDataFactories.apiResponse(null, false);
      mockResponse.error = {
        code: 'VALIDATION_ERROR',
        message: 'Email already exists',
      };

      mockApiClient.post.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.register(
          'existing@example.com',
          'password123',
          'Test User',
          'testuser'
        );
      });

      expect(result.current.error).toBe('Email already exists');
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  // Logout use case tests
  describe('Logout Use Case', () => {
    it('successfully logs out user', async () => {
      // Set up authenticated state
      const mockUser = testDataFactories.user();
      act(() => {
        useAuthStore.setState({
          user: mockUser,
          isAuthenticated: true,
        });
      });

      mockApiClient.post.mockResolvedValue(testDataFactories.apiResponse({}));

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.logout();
      });

      expect(mockApiClient.post).toHaveBeenCalledWith('/auth/logout');
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('clears state even if logout API fails', async () => {
      // Set up authenticated state
      const mockUser = testDataFactories.user();
      act(() => {
        useAuthStore.setState({
          user: mockUser,
          isAuthenticated: true,
        });
      });

      mockApiClient.post.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.logout();
      });

      // Should still clear state even if API call fails
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  // Token refresh tests
  describe('Token Refresh', () => {
    it('successfully refreshes tokens', async () => {
      const mockUser = testDataFactories.user();
      const mockResponse = testDataFactories.apiResponse({
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
        user: mockUser,
      });

      mockApiClient.post.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        const success = await result.current.refreshToken();
        expect(success).toBe(true);
      });

      expect(mockApiClient.post).toHaveBeenCalledWith('/auth/refresh');
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('handles refresh token expiration', async () => {
      const mockResponse = testDataFactories.apiResponse(null, false);
      mockResponse.error = {
        code: 'TOKEN_EXPIRED',
        message: 'Refresh token expired',
      };

      mockApiClient.post.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        const success = await result.current.refreshToken();
        expect(success).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  // Error handling tests
  describe('Error Handling', () => {
    it('clears error when clearError is called', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        useAuthStore.setState({ error: 'Test error' });
      });

      expect(result.current.error).toBe('Test error');

      act(() => {
        result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });

    it('handles network errors gracefully', async () => {
      mockApiClient.post.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.error).toBe('Network error occurred. Please try again.');
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  // State persistence tests
  describe('State Persistence', () => {
    it('persists authentication state to localStorage', async () => {
      const mockUser = testDataFactories.user();
      const mockResponse = testDataFactories.apiResponse({
        user: mockUser,
        access_token: 'token',
        refresh_token: 'refresh',
      });

      mockApiClient.post.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      // Check that localStorage.setItem was called with the persisted state
      expect(mockLocalStorage.setItem).toHaveBeenCalled();
    });

    it('clears persisted state on logout', async () => {
      mockApiClient.post.mockResolvedValue(testDataFactories.apiResponse({}));

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.logout();
      });

      // Verify state is cleared from persistence
      expect(mockLocalStorage.setItem).toHaveBeenCalled();
    });
  });

  // Store reset tests
  describe('Store Reset', () => {
    it('resets store to initial state', () => {
      const { result } = renderHook(() => useAuthStore());

      // Set some state
      act(() => {
        useAuthStore.setState({
          user: testDataFactories.user(),
          isAuthenticated: true,
          error: 'Some error',
        });
      });

      // Reset
      act(() => {
        result.current.reset();
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.error).toBeNull();
      expect(result.current.isLoading).toBe(false);
    });
  });
});