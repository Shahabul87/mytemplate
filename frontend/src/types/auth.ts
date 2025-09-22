/**
 * Frontend Auth Types - Domain Layer
 *
 * These types represent the domain concepts for authentication in the frontend.
 * They are independent of any specific framework or library.
 */

// Import shared types
import type {
  UserEntity,
  UserLoginRequest,
  UserLoginResponse,
  UserRegistrationRequest,
  AuthState,
  AuthActions
} from '../../../../shared/types/user.types';

// Re-export shared types for convenience
export type {
  UserEntity,
  UserLoginRequest,
  UserLoginResponse,
  UserRegistrationRequest,
  AuthState,
  AuthActions
};

// Frontend-specific authentication types
export interface AuthSession {
  user: UserEntity;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  isAuthenticated: true;
}

export interface UnauthenticatedSession {
  user: null;
  accessToken: null;
  refreshToken: null;
  expiresAt: null;
  isAuthenticated: false;
}

export type SessionState = AuthSession | UnauthenticatedSession;

// Form states
export interface LoginFormState {
  email: string;
  password: string;
  isLoading: boolean;
  errors: Partial<Record<keyof UserLoginRequest, string>>;
  rememberMe: boolean;
}

export interface RegisterFormState {
  email: string;
  name: string;
  password: string;
  confirmPassword: string;
  isLoading: boolean;
  errors: Partial<Record<keyof UserRegistrationRequest | 'confirmPassword', string>>;
  acceptTerms: boolean;
}

// Auth context interface (Clean Architecture - Application Layer)
export interface AuthContextValue {
  session: SessionState;
  isLoading: boolean;
  error: string | null;

  // Use cases
  login: (credentials: UserLoginRequest) => Promise<void>;
  register: (data: UserRegistrationRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

// Auth service interface (Infrastructure Layer)
export interface AuthServiceInterface {
  login(credentials: UserLoginRequest): Promise<UserLoginResponse>;
  register(data: UserRegistrationRequest): Promise<UserEntity>;
  logout(): Promise<void>;
  refreshToken(token: string): Promise<UserLoginResponse>;
  getCurrentUser(): Promise<UserEntity>;
  verifyEmail(token: string): Promise<void>;
}

// Storage interface (Infrastructure Layer)
export interface AuthStorageInterface {
  getToken(): string | null;
  setToken(token: string): void;
  getRefreshToken(): string | null;
  setRefreshToken(token: string): void;
  clearTokens(): void;
  getUser(): UserEntity | null;
  setUser(user: UserEntity): void;
  clearUser(): void;
}

// Auth guard types
export interface AuthGuardProps {
  children: React.ReactNode;
  redirectTo?: string;
  requireVerification?: boolean;
  allowedRoles?: string[];
}

export interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requireAuth?: boolean;
  requireVerification?: boolean;
}

// NextAuth integration types
export interface NextAuthUser {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  isVerified: boolean;
  accessToken: string;
  refreshToken: string;
}

export interface NextAuthSession {
  user: NextAuthUser;
  expires: string;
  accessToken: string;
}

// Auth middleware types
export interface AuthMiddlewareConfig {
  protectedPaths: string[];
  publicPaths: string[];
  loginPath: string;
  dashboardPath: string;
  requireVerification?: boolean;
}

// OAuth provider types
export interface OAuthProvider {
  id: string;
  name: string;
  type: 'oauth';
  clientId: string;
  authorizationUrl: string;
  tokenUrl: string;
  scope: string[];
  enabled: boolean;
}

// Auth event types
export interface AuthEvent {
  type: 'login' | 'logout' | 'register' | 'token_refresh' | 'session_expired';
  user?: UserEntity;
  timestamp: number;
  metadata?: Record<string, unknown>;
}