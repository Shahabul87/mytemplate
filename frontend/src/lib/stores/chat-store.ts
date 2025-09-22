/**
 * Chat Store - Application Layer
 *
 * Zustand store for chat state management following clean architecture principles.
 * Handles conversation and message state with use case orchestration.
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { ChatStore, ChatConversation, ChatMessage } from '@/components/features/chat/types/chat.types';
import type { ModelProvider } from '../../../shared/types/ai.types';
import { apiClient } from '@/lib/api/client';

interface ChatStoreState {
  // State
  currentConversation: ChatConversation | null;
  conversations: ChatConversation[];
  messages: ChatMessage[];
  isLoading: boolean;
  isTyping: boolean;
  error: string | null;

  // Actions
  sendMessage: (content: string) => Promise<void>;
  createConversation: (modelProvider: ModelProvider, modelName: string) => Promise<string>;
  loadConversation: (conversationId: string) => Promise<void>;
  loadConversations: () => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  clearMessages: () => void;
  setError: (error: string | null) => void;
  resetChatState: () => void;
}

const initialState = {
  currentConversation: null,
  conversations: [],
  messages: [],
  isLoading: false,
  isTyping: false,
  error: null,
};

export const useChatStore = create<ChatStoreState>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        sendMessage: async (content: string) => {
          const { currentConversation } = get();

          if (!currentConversation) {
            set({ error: 'No active conversation' });
            return;
          }

          try {
            set({ isLoading: true, error: null });

            // Add user message immediately
            const userMessage: ChatMessage = {
              id: `temp-${Date.now()}`,
              role: 'user',
              content,
              timestamp: new Date(),
            };

            set(state => ({
              messages: [...state.messages, userMessage]
            }));

            // Add loading assistant message
            const loadingMessage: ChatMessage = {
              id: `loading-${Date.now()}`,
              role: 'assistant',
              content: '',
              timestamp: new Date(),
              isLoading: true,
            };

            set(state => ({
              messages: [...state.messages, loadingMessage],
              isTyping: true
            }));

            // Send message to API
            const response = await apiClient.post(`/conversations/${currentConversation.id}/messages`, {
              content,
              role: 'user'
            });

            if (!response.success) {
              throw new Error(response.error?.message || 'Failed to send message');
            }

            // Remove loading message and add actual response
            set(state => ({
              messages: state.messages.filter(msg => msg.id !== loadingMessage.id),
              isTyping: false
            }));

            // Load updated conversation to get the AI response
            await get().loadConversation(currentConversation.id);

          } catch (error) {
            set(state => ({
              messages: state.messages.filter(msg => !msg.isLoading),
              isTyping: false,
              error: error instanceof Error ? error.message : 'Failed to send message'
            }));
          } finally {
            set({ isLoading: false });
          }
        },

        createConversation: async (modelProvider: ModelProvider, modelName: string) => {
          try {
            set({ isLoading: true, error: null });

            const response = await apiClient.post('/conversations', {
              model_provider: modelProvider,
              model_name: modelName,
              title: `New ${modelProvider} conversation`
            });

            if (!response.success) {
              throw new Error(response.error?.message || 'Failed to create conversation');
            }

            const newConversation: ChatConversation = {
              id: response.data.id,
              title: response.data.title,
              status: response.data.status,
              model_provider: response.data.model_provider,
              model_name: response.data.model_name,
              created_at: new Date(response.data.created_at),
              updated_at: new Date(response.data.updated_at),
              message_count: 0
            };

            set(state => ({
              conversations: [newConversation, ...state.conversations],
              currentConversation: newConversation,
              messages: []
            }));

            return newConversation.id;

          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to create conversation'
            });
            throw error;
          } finally {
            set({ isLoading: false });
          }
        },

        loadConversation: async (conversationId: string) => {
          try {
            set({ isLoading: true, error: null });

            // Load conversation details
            const conversationResponse = await apiClient.get(`/conversations/${conversationId}`);

            if (!conversationResponse.success) {
              throw new Error(conversationResponse.error?.message || 'Failed to load conversation');
            }

            // Load messages
            const messagesResponse = await apiClient.get(`/conversations/${conversationId}/messages`);

            if (!messagesResponse.success) {
              throw new Error(messagesResponse.error?.message || 'Failed to load messages');
            }

            const conversation: ChatConversation = {
              id: conversationResponse.data.id,
              title: conversationResponse.data.title,
              status: conversationResponse.data.status,
              model_provider: conversationResponse.data.model_provider,
              model_name: conversationResponse.data.model_name,
              created_at: new Date(conversationResponse.data.created_at),
              updated_at: new Date(conversationResponse.data.updated_at),
              message_count: conversationResponse.data.message_count
            };

            const messages: ChatMessage[] = messagesResponse.data.map((msg: any) => ({
              id: msg.id,
              role: msg.role,
              content: msg.content,
              timestamp: new Date(msg.timestamp)
            }));

            set({
              currentConversation: conversation,
              messages
            });

          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to load conversation'
            });
          } finally {
            set({ isLoading: false });
          }
        },

        loadConversations: async () => {
          try {
            set({ isLoading: true, error: null });

            const response = await apiClient.get('/conversations');

            if (!response.success) {
              throw new Error(response.error?.message || 'Failed to load conversations');
            }

            const conversations: ChatConversation[] = response.data.map((conv: any) => ({
              id: conv.id,
              title: conv.title,
              status: conv.status,
              model_provider: conv.model_provider,
              model_name: conv.model_name,
              created_at: new Date(conv.created_at),
              updated_at: new Date(conv.updated_at),
              message_count: conv.message_count,
              last_message_preview: conv.last_message_preview
            }));

            set({ conversations });

          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to load conversations'
            });
          } finally {
            set({ isLoading: false });
          }
        },

        deleteConversation: async (conversationId: string) => {
          try {
            set({ isLoading: true, error: null });

            const response = await apiClient.delete(`/conversations/${conversationId}`);

            if (!response.success) {
              throw new Error(response.error?.message || 'Failed to delete conversation');
            }

            set(state => {
              const filteredConversations = state.conversations.filter(c => c.id !== conversationId);
              const shouldClearCurrent = state.currentConversation?.id === conversationId;

              return {
                conversations: filteredConversations,
                currentConversation: shouldClearCurrent ? null : state.currentConversation,
                messages: shouldClearCurrent ? [] : state.messages
              };
            });

          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to delete conversation'
            });
          } finally {
            set({ isLoading: false });
          }
        },

        clearMessages: () => {
          set({ messages: [], error: null });
        },

        setError: (error: string | null) => {
          set({ error });
        },

        resetChatState: () => {
          set(initialState);
        }
      }),
      {
        name: 'chat-store',
        partialize: (state) => ({
          conversations: state.conversations,
          currentConversation: state.currentConversation
        })
      }
    ),
    { name: 'chat-store' }
  )
);