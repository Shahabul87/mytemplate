"""
Conversation repository interface.

This module defines the abstract interface for conversation data persistence operations.
The implementation should be provided by the infrastructure layer.
"""

from abc import ABC, abstractmethod
from typing import List, Optional
from uuid import UUID

from ..entities.conversation import Conversation, ConversationStatus, Message


class ConversationRepository(ABC):
    """Abstract repository interface for Conversation entity operations."""

    @abstractmethod
    async def save(self, conversation: Conversation) -> Conversation:
        """
        Save a conversation entity to the repository.

        Args:
            conversation: Conversation entity to save

        Returns:
            Saved conversation entity with updated metadata

        Raises:
            RepositoryError: If save operation fails
        """

    @abstractmethod
    async def find_by_id(self, conversation_id: UUID) -> Optional[Conversation]:
        """
        Find a conversation by its unique identifier.

        Args:
            conversation_id: Unique identifier of the conversation

        Returns:
            Conversation entity if found, None otherwise

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def find_by_user_id(self, user_id: UUID) -> List[Conversation]:
        """
        Find all conversations for a specific user.

        Args:
            user_id: Unique identifier of the user

        Returns:
            List of conversation entities belonging to the user

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def find_active_by_user_id(self, user_id: UUID) -> List[Conversation]:
        """
        Find all active conversations for a specific user.

        Args:
            user_id: Unique identifier of the user

        Returns:
            List of active conversation entities belonging to the user

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def find_by_status(self, status: ConversationStatus) -> List[Conversation]:
        """
        Find all conversations with a specific status.

        Args:
            status: Conversation status to filter by

        Returns:
            List of conversation entities with the specified status

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def update(self, conversation: Conversation) -> Conversation:
        """
        Update an existing conversation entity.

        Args:
            conversation: Conversation entity with updated data

        Returns:
            Updated conversation entity

        Raises:
            RepositoryError: If conversation not found or update fails
        """

    @abstractmethod
    async def delete(self, conversation_id: UUID) -> bool:
        """
        Delete a conversation by its unique identifier.

        Args:
            conversation_id: Unique identifier of the conversation to delete

        Returns:
            True if conversation was deleted, False if not found

        Raises:
            RepositoryError: If delete operation fails
        """

    @abstractmethod
    async def add_message(self, conversation_id: UUID, message: Message) -> Conversation:
        """
        Add a message to an existing conversation.

        Args:
            conversation_id: Unique identifier of the conversation
            message: Message to add to the conversation

        Returns:
            Updated conversation entity with the new message

        Raises:
            RepositoryError: If conversation not found or add operation fails
        """

    @abstractmethod
    async def update_message(self, conversation_id: UUID, message: Message) -> Conversation:
        """
        Update a message in an existing conversation.

        Args:
            conversation_id: Unique identifier of the conversation
            message: Message with updated data

        Returns:
            Updated conversation entity

        Raises:
            RepositoryError: If conversation or message not found, or update fails
        """

    @abstractmethod
    async def get_conversation_count_by_user(self, user_id: UUID) -> int:
        """
        Get the total number of conversations for a user.

        Args:
            user_id: Unique identifier of the user

        Returns:
            Total number of conversations for the user

        Raises:
            RepositoryError: If query operation fails
        """