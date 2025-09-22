/**
 * Conversation List Component - Presentation Layer
 *
 * Component for displaying and managing conversation history.
 * Follows clean architecture principles with proper separation of concerns.
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { ConversationListProps, ChatConversation } from '../types/chat.types';

function ConversationItem({
  conversation,
  isSelected,
  onSelect,
  onDelete
}: {
  conversation: ChatConversation;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (showDeleteConfirm) {
      onDelete();
      setShowDeleteConfirm(false);
    } else {
      setShowDeleteConfirm(true);
      // Auto-hide confirmation after 3 seconds
      setTimeout(() => setShowDeleteConfirm(false), 3000);
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div
      className={`group p-3 rounded-lg cursor-pointer transition-all ${
        isSelected
          ? 'bg-primary/10 border border-primary/20'
          : 'hover:bg-muted/50 border border-transparent'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate mb-1">
            {conversation.title}
          </h4>

          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <span className="capitalize">{conversation.model_provider}</span>
            <span>•</span>
            <span>{conversation.model_name}</span>
          </div>

          {conversation.last_message_preview && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
              {conversation.last_message_preview}
            </p>
          )}

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{conversation.message_count} messages</span>
            <span>{formatDate(conversation.updated_at)}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
            onClick={handleDelete}
          >
            {showDeleteConfirm ? (
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function EmptyConversations() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
        <svg
          className="w-6 h-6 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      </div>
      <h3 className="font-semibold mb-2">No conversations yet</h3>
      <p className="text-sm text-muted-foreground">
        Start a new conversation to see it here
      </p>
    </div>
  );
}

export function ConversationList({
  conversations,
  currentConversationId,
  onSelectConversation,
  onDeleteConversation
}: ConversationListProps) {
  const [filter, setFilter] = useState<'all' | 'today' | 'week'>('all');

  const filteredConversations = conversations.filter(conversation => {
    if (filter === 'all') return true;

    const now = new Date();
    const diffInHours = (now.getTime() - conversation.updated_at.getTime()) / (1000 * 60 * 60);

    if (filter === 'today') {
      return diffInHours < 24;
    } else if (filter === 'week') {
      return diffInHours < 168; // 7 days
    }

    return true;
  });

  const sortedConversations = filteredConversations.sort(
    (a, b) => b.updated_at.getTime() - a.updated_at.getTime()
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header with filter */}
      <div className="p-4 border-b">
        <h2 className="font-semibold mb-3">Conversations</h2>

        <div className="flex gap-1">
          {(['all', 'today', 'week'] as const).map((filterOption) => (
            <Button
              key={filterOption}
              variant={filter === filterOption ? 'default' : 'ghost'}
              size="sm"
              className="text-xs h-7"
              onClick={() => setFilter(filterOption)}
            >
              {filterOption === 'all' ? 'All' :
               filterOption === 'today' ? 'Today' : 'This Week'}
            </Button>
          ))}
        </div>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto">
        {sortedConversations.length === 0 ? (
          <EmptyConversations />
        ) : (
          <div className="p-2 space-y-1">
            {sortedConversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                isSelected={conversation.id === currentConversationId}
                onSelect={() => onSelectConversation(conversation.id)}
                onDelete={() => onDeleteConversation(conversation.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Stats footer */}
      {conversations.length > 0 && (
        <div className="p-4 border-t">
          <div className="text-xs text-muted-foreground text-center">
            {conversations.length} total conversation{conversations.length !== 1 ? 's' : ''}
            {filteredConversations.length !== conversations.length && (
              <span> • {filteredConversations.length} shown</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}