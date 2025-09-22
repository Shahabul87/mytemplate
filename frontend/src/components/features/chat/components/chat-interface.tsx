/**
 * Chat Interface Component - Presentation Layer
 *
 * Main chat interface that orchestrates all chat components.
 * Follows clean architecture with proper separation of concerns.
 */

'use client';

import { useEffect } from 'react';
import { useChatStore } from '@/lib/stores/chat-store';
import { MessageList } from './message-list';
import { MessageInput } from './message-input';
import { ModelSelector } from './model-selector';
import { ConversationList } from './conversation-list';
import { Button } from '@/components/ui/button';
import { ModelProvider } from '../../../../shared/types/ai.types';

export function ChatInterface() {
  const {
    currentConversation,
    conversations,
    messages,
    isLoading,
    isTyping,
    error,
    sendMessage,
    createConversation,
    loadConversation,
    loadConversations,
    deleteConversation,
    setError
  } = useChatStore();

  // Load conversations on component mount
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleSendMessage = async (content: string) => {
    if (!currentConversation) {
      setError('Please select or create a conversation first');
      return;
    }

    await sendMessage(content);
  };

  const handleCreateConversation = async () => {
    try {
      // Default to GPT-3.5 Turbo for new conversations
      const conversationId = await createConversation(ModelProvider.OPENAI, 'gpt-3.5-turbo');
      await loadConversations(); // Refresh the list
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  };

  const handleModelChange = async (provider: ModelProvider, modelName: string) => {
    if (currentConversation &&
        (currentConversation.model_provider !== provider ||
         currentConversation.model_name !== modelName)) {
      // Create new conversation with the selected model
      try {
        await createConversation(provider, modelName);
        await loadConversations(); // Refresh the list
      } catch (error) {
        console.error('Failed to change model:', error);
      }
    }
  };

  const handleSelectConversation = async (conversationId: string) => {
    if (conversationId !== currentConversation?.id) {
      await loadConversation(conversationId);
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    await deleteConversation(conversationId);
    await loadConversations(); // Refresh the list
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar with conversations */}
      <div className="w-80 border-r bg-muted/30">
        <div className="p-4 border-b">
          <Button onClick={handleCreateConversation} className="w-full">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Conversation
          </Button>
        </div>

        <ConversationList
          conversations={conversations}
          currentConversationId={currentConversation?.id}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={handleDeleteConversation}
        />
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        {/* Header with model selector */}
        <div className="border-b bg-background p-4">
          <div className="flex items-center justify-between">
            <div>
              {currentConversation ? (
                <div>
                  <h1 className="font-semibold">{currentConversation.title}</h1>
                  <p className="text-sm text-muted-foreground">
                    {currentConversation.message_count} messages
                  </p>
                </div>
              ) : (
                <div>
                  <h1 className="font-semibold">TaxoMind AI</h1>
                  <p className="text-sm text-muted-foreground">
                    Select a conversation or create a new one
                  </p>
                </div>
              )}
            </div>

            <div className="w-64">
              <ModelSelector
                currentProvider={currentConversation?.model_provider || ModelProvider.OPENAI}
                currentModel={currentConversation?.model_name || 'gpt-3.5-turbo'}
                onModelChange={handleModelChange}
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Error display */}
          {error && (
            <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <div className="flex items-center justify-between">
                <p className="text-sm text-destructive">{error}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setError(null)}
                  className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Messages area */}
        <MessageList
          messages={messages}
          isLoading={isLoading || isTyping}
        />

        {/* Message input */}
        <MessageInput
          onSendMessage={handleSendMessage}
          disabled={!currentConversation || isLoading}
          placeholder={
            currentConversation
              ? 'Type your message...'
              : 'Create a conversation to start chatting'
          }
        />
      </div>
    </div>
  );
}