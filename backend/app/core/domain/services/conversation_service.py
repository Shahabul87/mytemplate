"""
Conversation domain service.

This module contains domain business logic for Conversation entities.
Domain services encapsulate business operations that don't naturally fit within a single entity.
"""

from typing import List, Optional
from uuid import UUID

from ..entities.conversation import Conversation, ConversationStatus, Message, MessageRole, MessageStatus
from ..entities.ai_model import AIModel
from ..entities.user import User
from ..repositories.conversation_repository import ConversationRepository
from ..repositories.user_repository import UserRepository
from ..repositories.ai_model_repository import AIModelRepository
from ..value_objects.ai_prompt import AIPrompt


class ConversationService:
    """Domain service for Conversation business logic."""

    def __init__(
        self,
        conversation_repository: ConversationRepository,
        user_repository: UserRepository,
        ai_model_repository: AIModelRepository
    ):
        """
        Initialize the conversation service.

        Args:
            conversation_repository: Repository for conversation data operations
            user_repository: Repository for user data operations
            ai_model_repository: Repository for AI model data operations
        """
        self._conversation_repository = conversation_repository
        self._user_repository = user_repository
        self._ai_model_repository = ai_model_repository

    async def start_conversation(
        self,
        user_id: UUID,
        title: str,
        ai_model_id: UUID,
        initial_prompt: Optional[AIPrompt] = None
    ) -> Conversation:
        """
        Start a new conversation for a user.

        Args:
            user_id: Unique identifier of the user
            title: Conversation title
            ai_model_id: AI model to use for the conversation
            initial_prompt: Optional initial system prompt

        Returns:
            Newly created Conversation entity

        Raises:
            ValueError: If user or model not found, or user cannot access AI features
            RepositoryError: If save operation fails
        """
        # Validate user exists and can access AI features
        user = await self._user_repository.find_by_id(user_id)
        if not user:
            raise ValueError(f"User with ID {user_id} not found")

        if not user.can_access_ai_features():
            raise ValueError("User cannot access AI features. Please verify your account.")

        # Validate AI model exists and is active
        ai_model = await self._ai_model_repository.find_by_id(ai_model_id)
        if not ai_model:
            raise ValueError(f"AI model with ID {ai_model_id} not found")

        if not ai_model.is_active:
            raise ValueError(f"AI model {ai_model.name} is not active")

        # Create new conversation
        conversation = Conversation.create(
            user_id=user_id,
            title=title,
            ai_model_id=ai_model_id
        )

        # Add initial system message if prompt provided
        if initial_prompt:
            system_message = Message.create(
                role=MessageRole.SYSTEM,
                content=initial_prompt.content,
                conversation_id=conversation.id
            )
            conversation.add_message(system_message)

        # Save to repository
        return await self._conversation_repository.save(conversation)

    async def add_user_message(
        self,
        conversation_id: UUID,
        content: str
    ) -> Conversation:
        """
        Add a user message to an existing conversation.

        Args:
            conversation_id: Unique identifier of the conversation
            content: Message content

        Returns:
            Updated conversation with the new message

        Raises:
            ValueError: If conversation not found or not active
            RepositoryError: If update operation fails
        """
        conversation = await self._conversation_repository.find_by_id(conversation_id)
        if not conversation:
            raise ValueError(f"Conversation with ID {conversation_id} not found")

        if conversation.status != ConversationStatus.ACTIVE:
            raise ValueError("Cannot add messages to inactive conversation")

        # Create user message
        user_message = Message.create(
            role=MessageRole.USER,
            content=content,
            conversation_id=conversation_id
        )

        # Add message to conversation
        conversation.add_message(user_message)

        # Save updated conversation
        return await self._conversation_repository.update(conversation)

    async def add_assistant_message(
        self,
        conversation_id: UUID,
        content: str,
        token_count: Optional[int] = None,
        cost: Optional[float] = None
    ) -> Conversation:
        """
        Add an assistant message to an existing conversation.

        Args:
            conversation_id: Unique identifier of the conversation
            content: Message content
            token_count: Number of tokens used
            cost: Cost of generating the message

        Returns:
            Updated conversation with the new message

        Raises:
            ValueError: If conversation not found or not active
            RepositoryError: If update operation fails
        """
        conversation = await self._conversation_repository.find_by_id(conversation_id)
        if not conversation:
            raise ValueError(f"Conversation with ID {conversation_id} not found")

        if conversation.status != ConversationStatus.ACTIVE:
            raise ValueError("Cannot add messages to inactive conversation")

        # Create assistant message
        assistant_message = Message.create(
            role=MessageRole.ASSISTANT,
            content=content,
            conversation_id=conversation_id,
            token_count=token_count,
            cost=cost
        )

        # Add message to conversation
        conversation.add_message(assistant_message)

        # Save updated conversation
        return await self._conversation_repository.update(conversation)

    async def get_conversation_history(
        self,
        conversation_id: UUID,
        include_system_messages: bool = False
    ) -> List[Message]:
        """
        Get the message history for a conversation.

        Args:
            conversation_id: Unique identifier of the conversation
            include_system_messages: Whether to include system messages

        Returns:
            List of messages in chronological order

        Raises:
            ValueError: If conversation not found
            RepositoryError: If query operation fails
        """
        conversation = await self._conversation_repository.find_by_id(conversation_id)
        if not conversation:
            raise ValueError(f"Conversation with ID {conversation_id} not found")

        messages = conversation.messages

        if not include_system_messages:
            messages = [msg for msg in messages if msg.role != MessageRole.SYSTEM]

        # Sort by creation time
        return sorted(messages, key=lambda m: m.created_at)

    async def update_message_status(
        self,
        conversation_id: UUID,
        message_id: UUID,
        status: MessageStatus
    ) -> Conversation:
        """
        Update the status of a message in a conversation.

        Args:
            conversation_id: Unique identifier of the conversation
            message_id: Unique identifier of the message
            status: New message status

        Returns:
            Updated conversation entity

        Raises:
            ValueError: If conversation or message not found
            RepositoryError: If update operation fails
        """
        conversation = await self._conversation_repository.find_by_id(conversation_id)
        if not conversation:
            raise ValueError(f"Conversation with ID {conversation_id} not found")

        # Find and update message
        message_found = False
        for message in conversation.messages:
            if message.id == message_id:
                message.update_status(status)
                message_found = True
                break

        if not message_found:
            raise ValueError(f"Message with ID {message_id} not found in conversation")

        # Save updated conversation
        return await self._conversation_repository.update(conversation)

    async def archive_conversation(self, conversation_id: UUID) -> Conversation:
        """
        Archive a conversation.

        Args:
            conversation_id: Unique identifier of the conversation

        Returns:
            Updated conversation entity

        Raises:
            ValueError: If conversation not found
            RepositoryError: If update operation fails
        """
        conversation = await self._conversation_repository.find_by_id(conversation_id)
        if not conversation:
            raise ValueError(f"Conversation with ID {conversation_id} not found")

        # Archive conversation
        conversation.archive()

        # Save updated conversation
        return await self._conversation_repository.update(conversation)

    async def delete_conversation(self, conversation_id: UUID, user_id: UUID) -> bool:
        """
        Delete a conversation (only by the owner).

        Args:
            conversation_id: Unique identifier of the conversation
            user_id: Unique identifier of the user (must be owner)

        Returns:
            True if deleted successfully

        Raises:
            ValueError: If conversation not found or user is not owner
            RepositoryError: If delete operation fails
        """
        conversation = await self._conversation_repository.find_by_id(conversation_id)
        if not conversation:
            raise ValueError(f"Conversation with ID {conversation_id} not found")

        if conversation.user_id != user_id:
            raise ValueError("Only conversation owner can delete the conversation")

        return await self._conversation_repository.delete(conversation_id)

    async def get_user_conversations(
        self,
        user_id: UUID,
        include_archived: bool = False
    ) -> List[Conversation]:
        """
        Get all conversations for a user.

        Args:
            user_id: Unique identifier of the user
            include_archived: Whether to include archived conversations

        Returns:
            List of user's conversations

        Raises:
            RepositoryError: If query operation fails
        """
        if include_archived:
            return await self._conversation_repository.find_by_user_id(user_id)
        else:
            return await self._conversation_repository.find_active_by_user_id(user_id)

    async def calculate_conversation_cost(self, conversation_id: UUID) -> float:
        """
        Calculate the total cost of a conversation.

        Args:
            conversation_id: Unique identifier of the conversation

        Returns:
            Total cost of the conversation

        Raises:
            ValueError: If conversation not found
            RepositoryError: If query operation fails
        """
        conversation = await self._conversation_repository.find_by_id(conversation_id)
        if not conversation:
            raise ValueError(f"Conversation with ID {conversation_id} not found")

        total_cost = 0.0
        for message in conversation.messages:
            if message.cost:
                total_cost += message.cost

        return total_cost