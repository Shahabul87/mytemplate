/**
 * Auth Store - Application Layer
 *
 * This store manages authentication state following clean architecture principles.
 * It contains use cases and orchestrates domain logic without being coupled to specific frameworks.
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type {
  SessionState,
  AuthSession,
  UnauthenticatedSession,
  UserEntity,
  UserLoginRequest,
  UserRegistrationRequest,
} from '../../types/auth';

// Auth store state interface
interface AuthStore {
  // State
  session: SessionState;
  isLoading: boolean;
  error: string | null;

  // Use cases (Application Layer)
  login: (credentials: UserLoginRequest) => Promise<void>;
  register: (data: UserRegistrationRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
  clearError: () => void;
  updateUser: (user: Partial<UserEntity>) => void;

  // Internal actions
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

// Initial unauthenticated state
const createUnauthenticatedSession = (): UnauthenticatedSession => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  expiresAt: null,
  isAuthenticated: false,
});

// Create the auth store
export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        session: createUnauthenticatedSession(),
        isLoading: false,
        error: null,

        // Use cases implementation
        login: async (credentials: UserLoginRequest) => {
          const { setLoading, setError, setSession } = get();

          try {
            setLoading(true);
            setError(null);

            // This will be replaced with actual API service injection
            // Following dependency inversion principle
            const authService = await import('../services/auth-service').then(m => m.authService);
            const response = await authService.login(credentials);

            const authSession: AuthSession = {
              user: response.user,
              accessToken: response.accessToken,
              refreshToken: response.refreshToken,
              expiresAt: Date.now() + (response.expiresIn * 1000),
              isAuthenticated: true,
            };

            setSession(authSession);
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Login failed';
            setError(errorMessage);
            throw error;
          } finally {
            setLoading(false);
          }
        },

        register: async (data: UserRegistrationRequest) => {
          const { setLoading, setError } = get();

          try {
            setLoading(true);
            setError(null);

            const authService = await import('../services/auth-service').then(m => m.authService);
            await authService.register(data);

            // After successful registration, could auto-login or redirect to login
            // For now, we'll just clear loading state
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Registration failed';
            setError(errorMessage);
            throw error;
          } finally {
            setLoading(false);
          }
        },

        logout: async () => {
          const { setLoading, setError, clearSession } = get();

          try {
            setLoading(true);
            setError(null);

            const authService = await import('../services/auth-service').then(m => m.authService);
            await authService.logout();

            clearSession();
          } catch (error) {
            // Even if logout fails on server, clear local session
            clearSession();
            console.error('Logout error:', error);
          } finally {
            setLoading(false);
          }
        },

        refreshToken: async () => {
          const { session, setLoading, setError, setSession, clearSession } = get();

          if (!session.isAuthenticated || !session.refreshToken) {
            clearSession();
            return;
          }

          try {
            setLoading(true);
            setError(null);

            const authService = await import('../services/auth-service').then(m => m.authService);
            const response = await authService.refreshToken(session.refreshToken);

            const updatedSession: AuthSession = {
              ...session,
              accessToken: response.accessToken,
              refreshToken: response.refreshToken,
              expiresAt: Date.now() + (response.expiresIn * 1000),
            };

            setSession(updatedSession);
          } catch (error) {
            clearSession();
            const errorMessage = error instanceof Error ? error.message : 'Token refresh failed';
            setError(errorMessage);
          } finally {
            setLoading(false);
          }
        },

        checkAuthStatus: async () => {
          const { session, refreshToken, clearSession } = get();

          if (!session.isAuthenticated) {
            return;
          }

          // Check if token is expired or about to expire (within 5 minutes)
          const fiveMinutes = 5 * 60 * 1000;
          const now = Date.now();

          if (session.expiresAt && session.expiresAt <= now + fiveMinutes) {
            try {
              await refreshToken();
            } catch (error) {
              clearSession();
            }
          }
        },

        clearError: () => {
          set({ error: null }, false, 'clearError');
        },

        updateUser: (userUpdate: Partial<UserEntity>) => {
          const { session } = get();

          if (session.isAuthenticated) {
            const updatedSession: AuthSession = {
              ...session,
              user: { ...session.user, ...userUpdate },
            };

            set({ session: updatedSession }, false, 'updateUser');
          }
        },

        // Internal actions
        setSession: (session: AuthSession) => {
          set({ session }, false, 'setSession');
        },

        clearSession: () => {
          set({ session: createUnauthenticatedSession() }, false, 'clearSession');
        },

        setLoading: (isLoading: boolean) => {
          set({ isLoading }, false, 'setLoading');
        },

        setError: (error: string | null) => {
          set({ error }, false, 'setError');
        },
      }),
      {
        name: 'auth-store',
        partialize: (state) => ({
          session: state.session,
        }),
        onRehydrateStorage: () => (state) => {
          // Auto-check auth status when store is rehydrated
          if (state?.session.isAuthenticated) {
            state.checkAuthStatus();
          }
        },
      }
    ),
    { name: 'AuthStore' }
  )
);

// Selectors for optimal re-rendering
export const useAuth = () => useAuthStore((state) => state.session);
export const useAuthUser = () => useAuthStore((state) =>
  state.session.isAuthenticated ? state.session.user : null
);
export const useAuthLoading = () => useAuthStore((state) => state.isLoading);
export const useAuthError = () => useAuthStore((state) => state.error);

// Action selectors
export const useAuthActions = () => useAuthStore((state) => ({
  login: state.login,
  register: state.register,
  logout: state.logout,
  refreshToken: state.refreshToken,
  checkAuthStatus: state.checkAuthStatus,
  clearError: state.clearError,
  updateUser: state.updateUser,
}));

// Helper selectors
export const useIsAuthenticated = () => useAuthStore((state) => state.session.isAuthenticated);
export const useIsVerified = () => useAuthStore((state) =>
  state.session.isAuthenticated ? state.session.user.isVerified : false
);
export const useCanAccessAI = () => useAuthStore((state) =>
  state.session.isAuthenticated && state.session.user.isActive && state.session.user.isVerified
);