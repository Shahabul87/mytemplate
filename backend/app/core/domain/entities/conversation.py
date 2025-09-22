"""
Conversation domain entity.

This module contains the Conversation and Message entities which represent
conversations and individual messages in our domain.
"""
from datetime import datetime
from enum import Enum
from typing import List, Optional, Dict, Any
from uuid import UUID, uuid4


class MessageRole(Enum):
    """Enumeration of message roles in a conversation."""
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class MessageStatus(Enum):
    """Enumeration of message statuses."""
    SENT = "sent"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class Message:
    """
    Message entity representing a single message in a conversation.

    This entity encapsulates the business rules for individual messages.
    """

    def __init__(
        self,
        content: str,
        role: MessageRole,
        message_id: Optional[UUID] = None,
        status: MessageStatus = MessageStatus.SENT,
        metadata: Optional[Dict[str, Any]] = None,
        token_count: Optional[int] = None,
        cost: Optional[float] = None,
        model_used: Optional[str] = None,
        created_at: Optional[datetime] = None,
    ) -> None:
        """
        Initialize a Message entity.

        Args:
            content: The message content
            role: Who sent the message (user, assistant, system)
            message_id: Unique identifier (generated if not provided)
            status: Current status of the message
            metadata: Additional metadata for the message
            token_count: Number of tokens in the message
            cost: Cost associated with processing this message
            model_used: AI model used to generate this message (if assistant)
            created_at: When the message was created
        """
        self._id = message_id or uuid4()
        self._content = self._validate_content(content)
        self._role = role
        self._status = status
        self._metadata = metadata or {}
        self._token_count = token_count
        self._cost = cost
        self._model_used = model_used
        self._created_at = created_at or datetime.utcnow()

    @property
    def id(self) -> UUID:
        """Get message ID."""
        return self._id

    @property
    def content(self) -> str:
        """Get message content."""
        return self._content

    @property
    def role(self) -> MessageRole:
        """Get message role."""
        return self._role

    @property
    def status(self) -> MessageStatus:
        """Get message status."""
        return self._status

    @property
    def metadata(self) -> Dict[str, Any]:
        """Get message metadata."""
        return self._metadata.copy()

    @property
    def token_count(self) -> Optional[int]:
        """Get token count."""
        return self._token_count

    @property
    def cost(self) -> Optional[float]:
        """Get message cost."""
        return self._cost

    @property
    def model_used(self) -> Optional[str]:
        """Get model used for this message."""
        return self._model_used

    @property
    def created_at(self) -> datetime:
        """Get creation timestamp."""
        return self._created_at

    def update_status(self, new_status: MessageStatus) -> None:
        """
        Update message status.

        Args:
            new_status: New status for the message
        """
        self._status = new_status

    def update_content(self, new_content: str) -> None:
        """
        Update message content.

        Args:
            new_content: New content for the message

        Raises:
            ValueError: If content is invalid
        """
        self._content = self._validate_content(new_content)

    def add_metadata(self, key: str, value: Any) -> None:
        """
        Add metadata to the message.

        Args:
            key: Metadata key
            value: Metadata value
        """
        self._metadata[key] = value

    def set_token_count(self, token_count: int) -> None:
        """
        Set the token count for the message.

        Args:
            token_count: Number of tokens

        Raises:
            ValueError: If token count is invalid
        """
        if token_count < 0:
            raise ValueError("Token count cannot be negative")
        self._token_count = token_count

    def set_cost(self, cost: float) -> None:
        """
        Set the cost for processing this message.

        Args:
            cost: Processing cost

        Raises:
            ValueError: If cost is invalid
        """
        if cost < 0:
            raise ValueError("Cost cannot be negative")
        self._cost = cost

    def set_model_used(self, model: str) -> None:
        """
        Set the AI model used for this message.

        Args:
            model: Model identifier
        """
        self._model_used = model

    def is_from_user(self) -> bool:
        """Check if message is from user."""
        return self._role == MessageRole.USER

    def is_from_assistant(self) -> bool:
        """Check if message is from assistant."""
        return self._role == MessageRole.ASSISTANT

    def is_system_message(self) -> bool:
        """Check if message is a system message."""
        return self._role == MessageRole.SYSTEM

    def _validate_content(self, content: str) -> str:
        """
        Validate message content.

        Args:
            content: Content to validate

        Returns:
            Validated content

        Raises:
            ValueError: If content is invalid
        """
        if not content or not content.strip():
            raise ValueError("Message content cannot be empty")

        if len(content) > 100_000:  # Reasonable limit
            raise ValueError("Message content exceeds maximum length")

        return content.strip()

    def __eq__(self, other: object) -> bool:
        """Check equality based on message ID."""
        if not isinstance(other, Message):
            return NotImplemented
        return self._id == other._id

    def __hash__(self) -> int:
        """Hash based on message ID."""
        return hash(self._id)

    def __repr__(self) -> str:
        """String representation of the message."""
        return f"Message(id={self._id}, role={self._role.value}, status={self._status.value})"


class ConversationStatus(Enum):
    """Enumeration of conversation statuses."""
    ACTIVE = "active"
    PAUSED = "paused"
    COMPLETED = "completed"
    ARCHIVED = "archived"


class Conversation:
    """
    Conversation domain entity representing a conversation between user and AI.

    This entity encapsulates the business rules and invariants for conversations.
    It's framework-agnostic and contains pure business logic.
    """

    def __init__(
        self,
        user_id: UUID,
        title: str,
        conversation_id: Optional[UUID] = None,
        status: ConversationStatus = ConversationStatus.ACTIVE,
        messages: Optional[List[Message]] = None,
        total_tokens: int = 0,
        total_cost: float = 0.0,
        default_model: Optional[str] = None,
        created_at: Optional[datetime] = None,
        updated_at: Optional[datetime] = None,
    ) -> None:
        """
        Initialize a Conversation entity.

        Args:
            user_id: ID of the user who owns this conversation
            title: Title of the conversation
            conversation_id: Unique identifier (generated if not provided)
            status: Current status of the conversation
            messages: List of messages in the conversation
            total_tokens: Total tokens used in this conversation
            total_cost: Total cost of this conversation
            default_model: Default AI model for this conversation
            created_at: When the conversation was created
            updated_at: When the conversation was last updated
        """
        self._id = conversation_id or uuid4()
        self._user_id = user_id
        self._title = self._validate_title(title)
        self._status = status
        self._messages: List[Message] = messages or []
        self._total_tokens = total_tokens
        self._total_cost = total_cost
        self._default_model = default_model
        self._created_at = created_at or datetime.utcnow()
        self._updated_at = updated_at or datetime.utcnow()

    @property
    def id(self) -> UUID:
        """Get conversation ID."""
        return self._id

    @property
    def user_id(self) -> UUID:
        """Get user ID."""
        return self._user_id

    @property
    def title(self) -> str:
        """Get conversation title."""
        return self._title

    @property
    def status(self) -> ConversationStatus:
        """Get conversation status."""
        return self._status

    @property
    def messages(self) -> List[Message]:
        """Get conversation messages."""
        return self._messages.copy()

    @property
    def total_tokens(self) -> int:
        """Get total tokens used."""
        return self._total_tokens

    @property
    def total_cost(self) -> float:
        """Get total cost."""
        return self._total_cost

    @property
    def default_model(self) -> Optional[str]:
        """Get default model."""
        return self._default_model

    @property
    def created_at(self) -> datetime:
        """Get creation timestamp."""
        return self._created_at

    @property
    def updated_at(self) -> datetime:
        """Get last update timestamp."""
        return self._updated_at

    @property
    def message_count(self) -> int:
        """Get number of messages in conversation."""
        return len(self._messages)

    def update_title(self, new_title: str) -> None:
        """
        Update conversation title.

        Args:
            new_title: New title for the conversation

        Raises:
            ValueError: If title is invalid
        """
        self._title = self._validate_title(new_title)
        self._touch()

    def add_message(self, message: Message) -> None:
        """
        Add a message to the conversation.

        Args:
            message: Message to add
        """
        self._messages.append(message)

        # Update totals if message has cost/token info
        if message.token_count:
            self._total_tokens += message.token_count
        if message.cost:
            self._total_cost += message.cost

        self._touch()

    def get_message_by_id(self, message_id: UUID) -> Optional[Message]:
        """
        Get a specific message by ID.

        Args:
            message_id: ID of the message to find

        Returns:
            Message if found, None otherwise
        """
        for message in self._messages:
            if message.id == message_id:
                return message
        return None

    def get_recent_messages(self, limit: int = 10) -> List[Message]:
        """
        Get the most recent messages.

        Args:
            limit: Maximum number of messages to return

        Returns:
            List of recent messages
        """
        return self._messages[-limit:] if self._messages else []

    def get_user_messages(self) -> List[Message]:
        """
        Get all user messages.

        Returns:
            List of user messages
        """
        return [msg for msg in self._messages if msg.is_from_user()]

    def get_assistant_messages(self) -> List[Message]:
        """
        Get all assistant messages.

        Returns:
            List of assistant messages
        """
        return [msg for msg in self._messages if msg.is_from_assistant()]

    def pause(self) -> None:
        """Pause the conversation."""
        if self._status == ConversationStatus.ACTIVE:
            self._status = ConversationStatus.PAUSED
            self._touch()

    def resume(self) -> None:
        """Resume the conversation."""
        if self._status == ConversationStatus.PAUSED:
            self._status = ConversationStatus.ACTIVE
            self._touch()

    def complete(self) -> None:
        """Mark conversation as completed."""
        self._status = ConversationStatus.COMPLETED
        self._touch()

    def archive(self) -> None:
        """Archive the conversation."""
        self._status = ConversationStatus.ARCHIVED
        self._touch()

    def set_default_model(self, model: str) -> None:
        """
        Set the default AI model for this conversation.

        Args:
            model: Model identifier
        """
        self._default_model = model
        self._touch()

    def can_add_messages(self) -> bool:
        """
        Check if new messages can be added to this conversation.

        Returns:
            True if messages can be added, False otherwise
        """
        return self._status in [ConversationStatus.ACTIVE, ConversationStatus.PAUSED]

    def is_empty(self) -> bool:
        """
        Check if conversation has no messages.

        Returns:
            True if conversation is empty, False otherwise
        """
        return len(self._messages) == 0

    def get_conversation_context(self, max_messages: int = 20) -> List[Message]:
        """
        Get conversation context for AI processing.

        Args:
            max_messages: Maximum number of messages to include

        Returns:
            List of messages for context
        """
        return self.get_recent_messages(max_messages)

    def calculate_summary_stats(self) -> Dict[str, Any]:
        """
        Calculate summary statistics for the conversation.

        Returns:
            Dictionary with conversation statistics
        """
        user_messages = len(self.get_user_messages())
        assistant_messages = len(self.get_assistant_messages())

        return {
            "total_messages": self.message_count,
            "user_messages": user_messages,
            "assistant_messages": assistant_messages,
            "total_tokens": self._total_tokens,
            "total_cost": self._total_cost,
            "status": self._status.value,
            "duration_days": (datetime.utcnow() - self._created_at).days,
        }

    def _validate_title(self, title: str) -> str:
        """
        Validate conversation title.

        Args:
            title: Title to validate

        Returns:
            Normalized title

        Raises:
            ValueError: If title is invalid
        """
        if not title or len(title.strip()) < 1:
            raise ValueError("Conversation title cannot be empty")

        if len(title.strip()) > 200:
            raise ValueError("Conversation title must be less than 200 characters")

        return title.strip()

    def _touch(self) -> None:
        """Update the last modified timestamp."""
        self._updated_at = datetime.utcnow()

    def __eq__(self, other: object) -> bool:
        """Check equality based on conversation ID."""
        if not isinstance(other, Conversation):
            return NotImplemented
        return self._id == other._id

    def __hash__(self) -> int:
        """Hash based on conversation ID."""
        return hash(self._id)

    def __repr__(self) -> str:
        """String representation of the conversation."""
        return f"Conversation(id={self._id}, title='{self._title}', messages={self.message_count})"