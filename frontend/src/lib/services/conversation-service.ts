/**
 * Conversation Service - Infrastructure Layer
 *
 * Service for conversation-related API operations following clean architecture.
 * Handles communication with the backend conversation endpoints.
 */

import { apiClient } from '@/lib/api/client';
import type { ApiResponse } from '../../../shared/types/api.types';
import type { ConversationEntity, MessageEntity, ModelProvider, ConversationStatus } from '../../../shared/types/ai.types';

export interface CreateConversationRequest {
  model_provider: ModelProvider;
  model_name: string;
  title?: string;
}

export interface UpdateConversationRequest {
  title?: string;
  status?: ConversationStatus;
}

export interface SendMessageRequest {
  content: string;
  role: 'user';
}

export interface ConversationListResponse {
  id: string;
  title: string;
  status: ConversationStatus;
  model_provider: ModelProvider;
  model_name: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  last_message_preview?: string;
}

export interface ConversationDetailsResponse extends ConversationListResponse {
  messages?: MessageEntity[];
}

export interface ConversationStatsResponse {
  total_conversations: number;
  total_messages: number;
  conversations_by_provider: Record<ModelProvider, number>;
  messages_by_provider: Record<ModelProvider, number>;
  recent_activity: {
    conversations_this_week: number;
    messages_this_week: number;
  };
}

class ConversationService {
  /**
   * Get all conversations for the authenticated user
   */
  async getAllConversations(): Promise<ApiResponse<ConversationListResponse[]>> {
    return apiClient.get('/conversations');
  }

  /**
   * Get a specific conversation by ID
   */
  async getConversation(conversationId: string): Promise<ApiResponse<ConversationDetailsResponse>> {
    return apiClient.get(`/conversations/${conversationId}`);
  }

  /**
   * Create a new conversation
   */
  async createConversation(request: CreateConversationRequest): Promise<ApiResponse<ConversationEntity>> {
    return apiClient.post('/conversations', request);
  }

  /**
   * Update an existing conversation
   */
  async updateConversation(
    conversationId: string,
    request: UpdateConversationRequest
  ): Promise<ApiResponse<ConversationEntity>> {
    return apiClient.patch(`/conversations/${conversationId}`, request);
  }

  /**
   * Delete a conversation
   */
  async deleteConversation(conversationId: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/conversations/${conversationId}`);
  }

  /**
   * Delete all conversations for the authenticated user
   */
  async deleteAllConversations(): Promise<ApiResponse<{ deleted_count: number }>> {
    return apiClient.delete('/conversations');
  }

  /**
   * Duplicate an existing conversation
   */
  async duplicateConversation(conversationId: string): Promise<ApiResponse<ConversationEntity>> {
    return apiClient.post(`/conversations/${conversationId}/duplicate`);
  }

  /**
   * Get messages for a specific conversation
   */
  async getConversationMessages(
    conversationId: string,
    limit?: number,
    offset?: number
  ): Promise<ApiResponse<MessageEntity[]>> {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());

    const queryString = params.toString();
    const url = `/conversations/${conversationId}/messages${queryString ? `?${queryString}` : ''}`;

    return apiClient.get(url);
  }

  /**
   * Send a message to a conversation
   */
  async sendMessage(
    conversationId: string,
    request: SendMessageRequest
  ): Promise<ApiResponse<MessageEntity>> {
    return apiClient.post(`/conversations/${conversationId}/messages`, request);
  }

  /**
   * Delete a specific message
   */
  async deleteMessage(conversationId: string, messageId: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/conversations/${conversationId}/messages/${messageId}`);
  }

  /**
   * Search conversations by title or content
   */
  async searchConversations(
    query: string,
    limit?: number
  ): Promise<ApiResponse<ConversationListResponse[]>> {
    const params = new URLSearchParams();
    params.append('q', query);
    if (limit) params.append('limit', limit.toString());

    return apiClient.get(`/conversations/search?${params.toString()}`);
  }

  /**
   * Get conversation statistics
   */
  async getConversationStats(): Promise<ApiResponse<ConversationStatsResponse>> {
    return apiClient.get('/conversations/stats');
  }

  /**
   * Export all conversations
   */
  async exportConversations(format: 'json' | 'csv' = 'json'): Promise<ApiResponse<any>> {
    return apiClient.get(`/conversations/export?format=${format}`);
  }

  /**
   * Archive a conversation (soft delete)
   */
  async archiveConversation(conversationId: string): Promise<ApiResponse<ConversationEntity>> {
    return apiClient.patch(`/conversations/${conversationId}`, {
      status: 'archived' as ConversationStatus
    });
  }

  /**
   * Restore an archived conversation
   */
  async restoreConversation(conversationId: string): Promise<ApiResponse<ConversationEntity>> {
    return apiClient.patch(`/conversations/${conversationId}`, {
      status: 'active' as ConversationStatus
    });
  }

  /**
   * Get conversation activity feed
   */
  async getActivityFeed(limit: number = 10): Promise<ApiResponse<ConversationListResponse[]>> {
    return apiClient.get(`/conversations/activity?limit=${limit}`);
  }

  /**
   * Pin/unpin a conversation
   */
  async toggleConversationPin(conversationId: string, pinned: boolean): Promise<ApiResponse<ConversationEntity>> {
    return apiClient.patch(`/conversations/${conversationId}`, {
      pinned
    });
  }

  /**
   * Get pinned conversations
   */
  async getPinnedConversations(): Promise<ApiResponse<ConversationListResponse[]>> {
    return apiClient.get('/conversations?pinned=true');
  }

  /**
   * Generate conversation summary
   */
  async generateConversationSummary(conversationId: string): Promise<ApiResponse<{ summary: string }>> {
    return apiClient.post(`/conversations/${conversationId}/summary`);
  }

  /**
   * Get conversation analytics
   */
  async getConversationAnalytics(
    conversationId: string
  ): Promise<ApiResponse<{
    message_count: number;
    word_count: number;
    character_count: number;
    avg_response_time: number;
    sentiment_analysis?: {
      positive: number;
      negative: number;
      neutral: number;
    };
  }>> {
    return apiClient.get(`/conversations/${conversationId}/analytics`);
  }
}

// Export singleton instance
export const conversationService = new ConversationService();