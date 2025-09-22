/**
 * Chat Feature Types
 *
 * Type definitions for chat interface components following clean architecture.
 * These types represent the presentation layer's view of chat functionality.
 */

import type {
  ConversationEntity,
  MessageEntity,
  ModelProvider,
  MessageRole,
  ConversationStatus
} from '../../../../../shared/types/ai.types';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  isLoading?: boolean;
  error?: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  status: ConversationStatus;
  model_provider: ModelProvider;
  model_name: string;
  created_at: Date;
  updated_at: Date;
  message_count: number;
  last_message_preview?: string;
}

export interface ChatState {
  currentConversation: ChatConversation | null;
  messages: ChatMessage[];
  isLoading: boolean;
  isTyping: boolean;
  error: string | null;
}

export interface ChatActions {
  sendMessage: (content: string) => Promise<void>;
  createConversation: (modelProvider: ModelProvider, modelName: string) => Promise<string>;
  loadConversation: (conversationId: string) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  clearMessages: () => void;
  setError: (error: string | null) => void;
}

export interface ChatStore extends ChatState, ChatActions {}

export interface MessageInputProps {
  onSendMessage: (content: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export interface MessageListProps {
  messages: ChatMessage[];
  isLoading?: boolean;
}

export interface ConversationListProps {
  conversations: ChatConversation[];
  currentConversationId?: string;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
}

export interface ModelSelectorProps {
  currentProvider: ModelProvider;
  currentModel: string;
  onModelChange: (provider: ModelProvider, modelName: string) => void;
  disabled?: boolean;
}