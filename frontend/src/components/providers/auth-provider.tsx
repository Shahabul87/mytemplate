/**
 * Auth Provider - Presentation Layer
 *
 * This component provides authentication context to the application.
 * It's a React-specific adapter that connects the domain logic to the UI.
 */

'use client';

import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useAuthStore, useAuth, useAuthActions } from '../../lib/stores/auth-store';
import type { AuthContextValue } from '../../types/auth';

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const session = useAuth();
  const authActions = useAuthActions();
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  // Auto-check auth status on mount and when session changes
  useEffect(() => {
    if (session.isAuthenticated) {
      authActions.checkAuthStatus();
    }
  }, [session.isAuthenticated, authActions]);

  // Set up automatic token refresh
  useEffect(() => {
    if (!session.isAuthenticated) return;

    const interval = setInterval(() => {
      authActions.checkAuthStatus();
    }, 5 * 60 * 1000); // Check every 5 minutes

    return () => clearInterval(interval);
  }, [session.isAuthenticated, authActions]);

  const contextValue: AuthContextValue = {
    session,
    isLoading,
    error,
    ...authActions,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use auth context
export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }

  return context;
}

// Re-export store hooks for convenience
export {
  useAuth,
  useAuthUser,
  useAuthLoading,
  useAuthError,
  useAuthActions,
  useIsAuthenticated,
  useIsVerified,
  useCanAccessAI
} from '../../lib/stores/auth-store';