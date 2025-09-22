/**
 * Shared AI Types
 *
 * This file contains TypeScript type definitions that mirror the backend AI domain entities.
 * These types ensure consistency between frontend and backend representations.
 */

// Enums matching backend
export enum ModelProvider {
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  HUGGINGFACE = 'huggingface',
}

export enum ModelCapability {
  TEXT_GENERATION = 'text_generation',
  CODE_GENERATION = 'code_generation',
  CONVERSATION = 'conversation',
  SUMMARIZATION = 'summarization',
  TRANSLATION = 'translation',
  ANALYSIS = 'analysis',
}

export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system',
}

export enum MessageStatus {
  SENT = 'sent',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export enum ConversationStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

// Core entities
export interface AIModelEntity {
  id: string;
  name: string;
  provider: ModelProvider;
  modelIdentifier: string;
  capabilities: ModelCapability[];
  description?: string;
  maxTokens: number;
  costPerToken: number;
  isActive: boolean;
  configuration: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface MessageEntity {
  id: string;
  content: string;
  role: MessageRole;
  status: MessageStatus;
  metadata: Record<string, unknown>;
  tokenCount?: number;
  cost?: number;
  modelUsed?: string;
  createdAt: string;
}

export interface ConversationEntity {
  id: string;
  userId: string;
  title: string;
  status: ConversationStatus;
  messages: MessageEntity[];
  totalTokens: number;
  totalCost: number;
  defaultModel?: string;
  createdAt: string;
  updatedAt: string;
}

// Request/Response types
export interface CreateConversationRequest {
  title: string;
  defaultModel?: string;
}

export interface UpdateConversationRequest {
  title?: string;
  status?: ConversationStatus;
  defaultModel?: string;
}

export interface SendMessageRequest {
  conversationId: string;
  content: string;
  role?: MessageRole;
  model?: string;
}

export interface AIPromptRequest {
  prompt: string;
  model?: string;
  conversationId?: string;
  systemMessage?: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface AIResponseData {
  content: string;
  model: string;
  tokenCount: number;
  cost: number;
  finishReason: 'stop' | 'length' | 'content_filter' | 'error';
  metadata?: Record<string, unknown>;
}

export interface StreamChunk {
  id: string;
  content: string;
  delta: string;
  finished: boolean;
  error?: string;
}

// Extended types for frontend
export interface ConversationSummary {
  id: string;
  title: string;
  status: ConversationStatus;
  messageCount: number;
  lastMessage?: {
    content: string;
    role: MessageRole;
    createdAt: string;
  };
  totalTokens: number;
  totalCost: number;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationStats {
  totalMessages: number;
  userMessages: number;
  assistantMessages: number;
  totalTokens: number;
  totalCost: number;
  durationDays: number;
  status: ConversationStatus;
}

export interface ModelConfig {
  temperature: number;
  maxTokens: number;
  topP: number;
  frequencyPenalty: number;
  presencePenalty: number;
  stopSequences: string[];
}

export interface ChatMessage extends MessageEntity {
  isStreaming?: boolean;
  isError?: boolean;
  errorMessage?: string;
  isUser: boolean;
  isAssistant: boolean;
  isSystem: boolean;
}

// API Response wrappers
export interface AIModelResponse {
  success: boolean;
  data: AIModelEntity;
  message?: string;
}

export interface AIModelsResponse {
  success: boolean;
  data: AIModelEntity[];
  message?: string;
}

export interface ConversationResponse {
  success: boolean;
  data: ConversationEntity;
  message?: string;
}

export interface ConversationsResponse {
  success: boolean;
  data: ConversationSummary[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message?: string;
}

export interface MessageResponse {
  success: boolean;
  data: MessageEntity;
  message?: string;
}

export interface AIPromptResponse {
  success: boolean;
  data: AIResponseData;
  message?: string;
}

// Form and validation types
export interface ConversationFormData {
  title: string;
  defaultModel?: string;
}

export interface MessageFormData {
  content: string;
  attachments?: File[];
}

export interface AIConfigFormData {
  model: string;
  temperature: number;
  maxTokens: number;
  systemMessage?: string;
}

export interface ValidationErrors {
  title?: string[];
  content?: string[];
  model?: string[];
  temperature?: string[];
  maxTokens?: string[];
  general?: string[];
}

// Store types
export interface AIState {
  models: AIModelEntity[];
  selectedModel: AIModelEntity | null;
  isLoadingModels: boolean;
  error: string | null;
}

export interface ConversationState {
  conversations: ConversationSummary[];
  activeConversation: ConversationEntity | null;
  isLoading: boolean;
  isCreating: boolean;
  isSending: boolean;
  error: string | null;
}

export interface ChatState {
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingMessageId: string | null;
  error: string | null;
  config: ModelConfig;
}

// Hook return types
export interface UseAIModels {
  models: AIModelEntity[];
  selectedModel: AIModelEntity | null;
  isLoading: boolean;
  error: string | null;
  selectModel: (model: AIModelEntity) => void;
  refreshModels: () => Promise<void>;
}

export interface UseConversations {
  conversations: ConversationSummary[];
  isLoading: boolean;
  error: string | null;
  createConversation: (data: CreateConversationRequest) => Promise<ConversationEntity>;
  updateConversation: (id: string, data: UpdateConversationRequest) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  refreshConversations: () => Promise<void>;
}

export interface UseChat {
  messages: ChatMessage[];
  isStreaming: boolean;
  error: string | null;
  sendMessage: (content: string, model?: string) => Promise<void>;
  clearMessages: () => void;
  retryMessage: (messageId: string) => Promise<void>;
}