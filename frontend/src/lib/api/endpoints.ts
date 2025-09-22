/**
 * API Endpoints Configuration - Infrastructure Layer
 *
 * This file defines all API endpoints used by the application.
 * Following clean architecture, this is part of the infrastructure layer.
 */

import type { ApiEndpoints } from '../../types/api';

export const endpoints: ApiEndpoints = {
  // Authentication endpoints
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    profile: '/auth/profile',
    verifyEmail: '/auth/verify-email',
    resetPassword: '/auth/reset-password',
  },

  // AI model endpoints
  ai: {
    models: '/ai/models',
    chat: '/ai/chat',
    prompt: '/ai/prompt',
  },

  // Conversation endpoints
  conversations: {
    list: '/conversations',
    create: '/conversations',
    get: (id: string) => `/conversations/${id}`,
    update: (id: string) => `/conversations/${id}`,
    delete: (id: string) => `/conversations/${id}`,
    messages: (id: string) => `/conversations/${id}/messages`,
  },

  // User management endpoints
  users: {
    profile: '/users/profile',
    updateProfile: '/users/profile',
    changePassword: '/users/change-password',
    uploadAvatar: '/users/avatar',
  },
};

// Helper function to build URLs with query parameters
export function buildUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
  if (!params || Object.keys(params).length === 0) {
    return endpoint;
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `${endpoint}?${queryString}` : endpoint;
}

// Helper function for pagination parameters
export function buildPaginatedUrl(
  endpoint: string,
  page?: number,
  limit?: number,
  additionalParams?: Record<string, string | number | boolean>
): string {
  const params: Record<string, string | number | boolean> = {
    ...additionalParams,
  };

  if (page !== undefined) {
    params.page = page;
  }

  if (limit !== undefined) {
    params.limit = limit;
  }

  return buildUrl(endpoint, params);
}

// Specific endpoint builders for common use cases
export const endpointBuilders = {
  // Conversation endpoints with parameters
  getConversation: (id: string) => endpoints.conversations.get(id),
  updateConversation: (id: string) => endpoints.conversations.update(id),
  deleteConversation: (id: string) => endpoints.conversations.delete(id),
  getConversationMessages: (id: string, page?: number, limit?: number) =>
    buildPaginatedUrl(endpoints.conversations.messages(id), page, limit),

  // Paginated conversation list
  getConversations: (page?: number, limit?: number, search?: string) =>
    buildPaginatedUrl(endpoints.conversations.list, page, limit, search ? { search } : undefined),

  // AI endpoints with parameters
  sendPrompt: (model?: string) =>
    buildUrl(endpoints.ai.prompt, model ? { model } : undefined),

  sendChatMessage: (conversationId: string, model?: string) =>
    buildUrl(endpoints.ai.chat, { conversationId, ...(model && { model }) }),

  // User endpoints
  getUserProfile: () => endpoints.users.profile,
  updateUserProfile: () => endpoints.users.updateProfile,
  changeUserPassword: () => endpoints.users.changePassword,
  uploadUserAvatar: () => endpoints.users.uploadAvatar,

  // Auth endpoints
  loginUser: () => endpoints.auth.login,
  registerUser: () => endpoints.auth.register,
  logoutUser: () => endpoints.auth.logout,
  refreshUserToken: () => endpoints.auth.refresh,
  verifyUserEmail: (token: string) => buildUrl(endpoints.auth.verifyEmail, { token }),
  resetUserPassword: () => endpoints.auth.resetPassword,
};

// WebSocket endpoints (if different from HTTP)
export const wsEndpoints = {
  chat: '/ws/chat',
  notifications: '/ws/notifications',
  conversations: (id: string) => `/ws/conversations/${id}`,
};

// API versioning support
export const versionedEndpoints = {
  v1: endpoints,
  // v2: {...} // For future API versions
};

// Environment-specific endpoint overrides
export function getEndpoints(version: 'v1' = 'v1'): ApiEndpoints {
  const baseEndpoints = versionedEndpoints[version];

  // Override endpoints based on environment if needed
  if (process.env.NODE_ENV === 'development') {
    // Development-specific overrides
    return baseEndpoints;
  }

  if (process.env.NODE_ENV === 'production') {
    // Production-specific overrides
    return baseEndpoints;
  }

  return baseEndpoints;
}