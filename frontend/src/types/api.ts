/**
 * Frontend API Types - Infrastructure Layer
 *
 * These types define the contracts for API communication.
 * Following clean architecture, these are interfaces that the infrastructure layer implements.
 */

// Import shared API types
import type {
  ApiResponse,
  ApiError,
  PaginatedResponse,
  HttpMethod,
  RequestConfig
} from '../../../../shared/types/api.types';

// Re-export shared types
export type {
  ApiResponse,
  ApiError,
  PaginatedResponse,
  HttpMethod,
  RequestConfig
};

// Import domain types
import type {
  UserEntity,
  UserLoginRequest,
  UserLoginResponse,
  UserRegistrationRequest
} from './auth';

import type {
  AIModelEntity,
  ConversationEntity,
  MessageEntity,
  ConversationSummary,
  AIPromptRequest,
  AIResponseData
} from '../../../../shared/types/ai.types';

// API Client Interface (Infrastructure Layer)
export interface ApiClientInterface {
  // Core HTTP methods
  get<T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>>;
  post<T>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>>;
  put<T>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>>;
  patch<T>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>>;
  delete<T>(url: string, config?: RequestConfig): Promise<ApiResponse<T>>;

  // Convenience methods
  upload<T>(url: string, file: File, config?: RequestConfig): Promise<ApiResponse<T>>;
  download(url: string, config?: RequestConfig): Promise<Blob>;

  // Configuration
  setAuthToken(token: string): void;
  clearAuthToken(): void;
  setBaseURL(url: string): void;
}

// Endpoint configurations
export interface ApiEndpoints {
  // Auth endpoints
  auth: {
    login: string;
    register: string;
    logout: string;
    refresh: string;
    profile: string;
    verifyEmail: string;
    resetPassword: string;
  };

  // AI endpoints
  ai: {
    models: string;
    chat: string;
    prompt: string;
  };

  // Conversation endpoints
  conversations: {
    list: string;
    create: string;
    get: (id: string) => string;
    update: (id: string) => string;
    delete: (id: string) => string;
    messages: (id: string) => string;
  };

  // User endpoints
  users: {
    profile: string;
    updateProfile: string;
    changePassword: string;
    uploadAvatar: string;
  };
}

// Request/Response type mappings for each endpoint
export interface AuthApiRequests {
  login: UserLoginRequest;
  register: UserRegistrationRequest;
  logout: void;
  refresh: { refreshToken: string };
  verifyEmail: { token: string };
  resetPassword: { email: string };
}

export interface AuthApiResponses {
  login: UserLoginResponse;
  register: UserEntity;
  logout: void;
  refresh: UserLoginResponse;
  verifyEmail: void;
  resetPassword: void;
}

export interface AIApiRequests {
  models: void;
  prompt: AIPromptRequest;
  chat: {
    conversationId: string;
    message: string;
    model?: string;
  };
}

export interface AIApiResponses {
  models: AIModelEntity[];
  prompt: AIResponseData;
  chat: MessageEntity;
}

export interface ConversationApiRequests {
  list: { page?: number; limit?: number };
  create: { title: string; defaultModel?: string };
  get: { id: string };
  update: { title?: string; status?: string };
  delete: void;
  messages: { conversationId: string; page?: number; limit?: number };
}

export interface ConversationApiResponses {
  list: PaginatedResponse<ConversationSummary>;
  create: ConversationEntity;
  get: ConversationEntity;
  update: ConversationEntity;
  delete: void;
  messages: PaginatedResponse<MessageEntity>;
}

// API Service interfaces (Infrastructure Layer contracts)
export interface AuthApiService {
  login(credentials: UserLoginRequest): Promise<UserLoginResponse>;
  register(data: UserRegistrationRequest): Promise<UserEntity>;
  logout(): Promise<void>;
  refreshToken(token: string): Promise<UserLoginResponse>;
  getCurrentUser(): Promise<UserEntity>;
  verifyEmail(token: string): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
}

export interface AIApiService {
  getModels(): Promise<AIModelEntity[]>;
  sendPrompt(request: AIPromptRequest): Promise<AIResponseData>;
  sendChatMessage(conversationId: string, message: string, model?: string): Promise<MessageEntity>;
  streamResponse(request: AIPromptRequest): AsyncIterable<string>;
}

export interface ConversationApiService {
  getConversations(page?: number, limit?: number): Promise<PaginatedResponse<ConversationSummary>>;
  createConversation(title: string, defaultModel?: string): Promise<ConversationEntity>;
  getConversation(id: string): Promise<ConversationEntity>;
  updateConversation(id: string, updates: { title?: string; status?: string }): Promise<ConversationEntity>;
  deleteConversation(id: string): Promise<void>;
  getMessages(conversationId: string, page?: number, limit?: number): Promise<PaginatedResponse<MessageEntity>>;
}

// HTTP client configuration
export interface HttpClientConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
  withCredentials: boolean;
  retries: number;
  retryDelay: number;
}

// Request interceptors
export interface RequestInterceptor {
  onRequest?: (config: RequestConfig) => RequestConfig | Promise<RequestConfig>;
  onRequestError?: (error: Error) => Error | Promise<Error>;
}

// Response interceptors
export interface ResponseInterceptor {
  onResponse?: <T>(response: ApiResponse<T>) => ApiResponse<T> | Promise<ApiResponse<T>>;
  onResponseError?: (error: ApiError) => ApiError | Promise<ApiError>;
}

// API client factory interface
export interface ApiClientFactory {
  create(config: HttpClientConfig): ApiClientInterface;
  createWithAuth(config: HttpClientConfig, authToken: string): ApiClientInterface;
}

// WebSocket API types for real-time features
export interface WebSocketApiInterface {
  connect(url: string, protocols?: string[]): void;
  disconnect(): void;
  send<T>(data: T): void;
  onMessage<T>(callback: (data: T) => void): void;
  onError(callback: (error: Event) => void): void;
  onClose(callback: (event: CloseEvent) => void): void;
  isConnected(): boolean;
}

// Real-time conversation updates
export interface ConversationWebSocketEvents {
  messageReceived: MessageEntity;
  messageStatusUpdate: {
    messageId: string;
    status: string;
  };
  conversationUpdate: {
    conversationId: string;
    update: Partial<ConversationEntity>;
  };
  typingIndicator: {
    conversationId: string;
    isTyping: boolean;
    userId: string;
  };
}

// Error handling types
export interface ApiErrorHandler {
  handle(error: ApiError): void;
  canHandle(error: ApiError): boolean;
}

export interface NetworkErrorHandler extends ApiErrorHandler {
  handleNetworkError(error: Error): void;
}

export interface AuthErrorHandler extends ApiErrorHandler {
  handleUnauthorized(): void;
  handleTokenExpired(): void;
}

// Cache interface for API responses
export interface ApiCacheInterface {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T, ttl?: number): void;
  delete(key: string): void;
  clear(): void;
  has(key: string): boolean;
}

// API query configuration for TanStack Query integration
export interface QueryConfig {
  enabled?: boolean;
  staleTime?: number;
  cacheTime?: number;
  retry?: number | boolean;
  retryDelay?: number;
  refetchOnWindowFocus?: boolean;
  refetchOnReconnect?: boolean;
}

// Mutation configuration
export interface MutationConfig {
  retry?: number | boolean;
  retryDelay?: number;
  onSuccess?: <T>(data: T) => void;
  onError?: (error: ApiError) => void;
  onSettled?: () => void;
}