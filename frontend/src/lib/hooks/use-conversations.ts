/**
 * Conversations Hook - Application Layer
 *
 * Custom hook for conversation management following clean architecture.
 * Provides conversation CRUD operations with proper error handling.
 */

import { useCallback, useEffect, useState } from 'react';
import { useChatStore } from '@/lib/stores/chat-store';
import type { ChatConversation } from '@/components/features/chat/types/chat.types';
import type { ModelProvider } from '../../../shared/types/ai.types';

interface UseConversationsReturn {
  conversations: ChatConversation[];
  currentConversation: ChatConversation | null;
  isLoading: boolean;
  error: string | null;

  // Conversation operations
  createConversation: (provider: ModelProvider, modelName: string, title?: string) => Promise<string>;
  loadConversation: (conversationId: string) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  updateConversationTitle: (conversationId: string, title: string) => Promise<void>;
  duplicateConversation: (conversationId: string) => Promise<string>;

  // Bulk operations
  deleteAllConversations: () => Promise<void>;
  exportConversations: () => Promise<void>;

  // Utility functions
  refreshConversations: () => Promise<void>;
  searchConversations: (query: string) => ChatConversation[];
  getConversationStats: () => {
    total: number;
    byProvider: Record<ModelProvider, number>;
    totalMessages: number;
  };
}

export function useConversations(): UseConversationsReturn {
  const {
    conversations,
    currentConversation,
    isLoading,
    error,
    createConversation: storeCreateConversation,
    loadConversation: storeLoadConversation,
    loadConversations,
    deleteConversation: storeDeleteConversation,
    setError
  } = useChatStore();

  const [searchQuery, setSearchQuery] = useState('');

  // Load conversations on hook initialization
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const createConversation = useCallback(async (
    provider: ModelProvider,
    modelName: string,
    title?: string
  ): Promise<string> => {
    try {
      const conversationId = await storeCreateConversation(provider, modelName);

      // Update title if provided
      if (title && title !== `New ${provider} conversation`) {
        await updateConversationTitle(conversationId, title);
      }

      await loadConversations(); // Refresh list
      return conversationId;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create conversation';
      setError(message);
      throw error;
    }
  }, [storeCreateConversation, loadConversations, setError]);

  const loadConversation = useCallback(async (conversationId: string): Promise<void> => {
    try {
      await storeLoadConversation(conversationId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load conversation';
      setError(message);
      throw error;
    }
  }, [storeLoadConversation, setError]);

  const deleteConversation = useCallback(async (conversationId: string): Promise<void> => {
    try {
      await storeDeleteConversation(conversationId);
      await loadConversations(); // Refresh list
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete conversation';
      setError(message);
      throw error;
    }
  }, [storeDeleteConversation, loadConversations, setError]);

  const updateConversationTitle = useCallback(async (
    conversationId: string,
    title: string
  ): Promise<void> => {
    try {
      const { apiClient } = await import('@/lib/api/client');

      const response = await apiClient.patch(`/conversations/${conversationId}`, {
        title: title.trim()
      });

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update conversation title');
      }

      await loadConversations(); // Refresh list
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update conversation title';
      setError(message);
      throw error;
    }
  }, [loadConversations, setError]);

  const duplicateConversation = useCallback(async (conversationId: string): Promise<string> => {
    try {
      const { apiClient } = await import('@/lib/api/client');

      const response = await apiClient.post(`/conversations/${conversationId}/duplicate`);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to duplicate conversation');
      }

      await loadConversations(); // Refresh list
      return response.data.id;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to duplicate conversation';
      setError(message);
      throw error;
    }
  }, [loadConversations, setError]);

  const deleteAllConversations = useCallback(async (): Promise<void> => {
    try {
      const { apiClient } = await import('@/lib/api/client');

      const response = await apiClient.delete('/conversations');

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete all conversations');
      }

      await loadConversations(); // Refresh list
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete all conversations';
      setError(message);
      throw error;
    }
  }, [loadConversations, setError]);

  const exportConversations = useCallback(async (): Promise<void> => {
    try {
      const { apiClient } = await import('@/lib/api/client');

      const response = await apiClient.get('/conversations/export');

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to export conversations');
      }

      // Create and download the export file
      const dataStr = JSON.stringify(response.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `taxomind-conversations-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to export conversations';
      setError(message);
      throw error;
    }
  }, [setError]);

  const refreshConversations = useCallback(async (): Promise<void> => {
    await loadConversations();
  }, [loadConversations]);

  const searchConversations = useCallback((query: string): ChatConversation[] => {
    if (!query.trim()) return conversations;

    const searchTerm = query.toLowerCase();
    return conversations.filter(conversation =>
      conversation.title.toLowerCase().includes(searchTerm) ||
      conversation.model_provider.toLowerCase().includes(searchTerm) ||
      conversation.model_name.toLowerCase().includes(searchTerm) ||
      conversation.last_message_preview?.toLowerCase().includes(searchTerm)
    );
  }, [conversations]);

  const getConversationStats = useCallback(() => {
    const stats = {
      total: conversations.length,
      byProvider: {} as Record<ModelProvider, number>,
      totalMessages: conversations.reduce((sum, conv) => sum + conv.message_count, 0)
    };

    // Initialize provider counts
    Object.values(ModelProvider).forEach(provider => {
      stats.byProvider[provider] = 0;
    });

    // Count conversations by provider
    conversations.forEach(conversation => {
      stats.byProvider[conversation.model_provider]++;
    });

    return stats;
  }, [conversations]);

  return {
    conversations,
    currentConversation,
    isLoading,
    error,
    createConversation,
    loadConversation,
    deleteConversation,
    updateConversationTitle,
    duplicateConversation,
    deleteAllConversations,
    exportConversations,
    refreshConversations,
    searchConversations,
    getConversationStats
  };
}