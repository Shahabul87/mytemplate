"""
Start Conversation Use Case.

This module contains the application logic for starting a new conversation.
Use cases orchestrate domain entities and services to fulfill application requirements.
"""

from typing import Optional
from uuid import UUID

from ....domain.entities.conversation import Conversation
from ....domain.services.conversation_service import ConversationService
from ....domain.value_objects.ai_prompt import AIPrompt, PromptType


class StartConversationRequest:
    """Request object for starting a conversation."""

    def __init__(
        self,
        user_id: UUID,
        title: str,
        ai_model_id: UUID,
        initial_prompt: Optional[str] = None
    ):
        """
        Initialize the start conversation request.

        Args:
            user_id: Unique identifier of the user
            title: Conversation title
            ai_model_id: AI model to use for the conversation
            initial_prompt: Optional initial system prompt
        """
        self.user_id = user_id
        self.title = title
        self.ai_model_id = ai_model_id
        self.initial_prompt = initial_prompt


class StartConversationResponse:
    """Response object for starting a conversation."""

    def __init__(
        self,
        conversation_id: UUID,
        title: str,
        ai_model_id: UUID,
        created_at: str,
        status: str
    ):
        """
        Initialize the start conversation response.

        Args:
            conversation_id: Unique identifier of the conversation
            title: Conversation title
            ai_model_id: AI model used for the conversation
            created_at: Conversation creation timestamp
            status: Conversation status
        """
        self.conversation_id = conversation_id
        self.title = title
        self.ai_model_id = ai_model_id
        self.created_at = created_at
        self.status = status


class StartConversationUseCase:
    """Use case for starting a new conversation."""

    def __init__(self, conversation_service: ConversationService):
        """
        Initialize the use case.

        Args:
            conversation_service: Domain service for conversation operations
        """
        self._conversation_service = conversation_service

    async def execute(self, request: StartConversationRequest) -> StartConversationResponse:
        """
        Execute the start conversation use case.

        Args:
            request: Start conversation request data

        Returns:
            Start conversation response with conversation details

        Raises:
            ValueError: If user or model not found, or user cannot access AI features
            ApplicationError: If conversation creation fails
        """
        try:
            # Create initial prompt if provided
            initial_prompt = None
            if request.initial_prompt:
                initial_prompt = AIPrompt(
                    content=request.initial_prompt,
                    prompt_type=PromptType.SYSTEM
                )

            # Start conversation through domain service
            conversation = await self._conversation_service.start_conversation(
                user_id=request.user_id,
                title=request.title,
                ai_model_id=request.ai_model_id,
                initial_prompt=initial_prompt
            )

            # Return response
            return StartConversationResponse(
                conversation_id=conversation.id,
                title=conversation.title,
                ai_model_id=conversation.ai_model_id,
                created_at=conversation.created_at.isoformat(),
                status=conversation.status.value
            )

        except ValueError as e:
            # Re-raise domain validation errors
            raise e
        except Exception as e:
            # Wrap other errors as application errors
            raise ApplicationError(f"Failed to start conversation: {str(e)}") from e


class ApplicationError(Exception):
    """Base exception for application layer errors."""
    pass