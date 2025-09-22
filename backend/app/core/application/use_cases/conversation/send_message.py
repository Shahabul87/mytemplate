"""
Send Message Use Case.

This module contains the application logic for sending a message in a conversation.
Use cases orchestrate domain entities and services to fulfill application requirements.
"""

from typing import List, Dict, Any, Optional
from uuid import UUID

from ....domain.entities.conversation import Message
from ....domain.services.conversation_service import ConversationService
from ....domain.services.ai_model_service import AIModelService
from ....domain.value_objects.ai_prompt import AIPrompt, PromptType
from ...interfaces.ai_service import AIService, AIResponse


class SendMessageRequest:
    """Request object for sending a message."""

    def __init__(self, conversation_id: UUID, content: str, user_id: UUID):
        """
        Initialize the send message request.

        Args:
            conversation_id: Unique identifier of the conversation
            content: Message content
            user_id: Unique identifier of the user sending the message
        """
        self.conversation_id = conversation_id
        self.content = content
        self.user_id = user_id


class SendMessageResponse:
    """Response object for sending a message."""

    def __init__(
        self,
        user_message_id: UUID,
        assistant_message_id: UUID,
        assistant_content: str,
        token_count: int,
        cost: float,
        conversation_id: UUID
    ):
        """
        Initialize the send message response.

        Args:
            user_message_id: ID of the user's message
            assistant_message_id: ID of the assistant's response
            assistant_content: Content of the assistant's response
            token_count: Number of tokens used
            cost: Cost of generating the response
            conversation_id: ID of the conversation
        """
        self.user_message_id = user_message_id
        self.assistant_message_id = assistant_message_id
        self.assistant_content = assistant_content
        self.token_count = token_count
        self.cost = cost
        self.conversation_id = conversation_id


class SendMessageUseCase:
    """Use case for sending a message in a conversation."""

    def __init__(
        self,
        conversation_service: ConversationService,
        ai_model_service: AIModelService,
        ai_service: AIService
    ):
        """
        Initialize the use case.

        Args:
            conversation_service: Domain service for conversation operations
            ai_model_service: Domain service for AI model operations
            ai_service: Infrastructure service for AI operations
        """
        self._conversation_service = conversation_service
        self._ai_model_service = ai_model_service
        self._ai_service = ai_service

    async def execute(self, request: SendMessageRequest) -> SendMessageResponse:
        """
        Execute the send message use case.

        Args:
            request: Send message request data

        Returns:
            Send message response with assistant reply

        Raises:
            ValueError: If conversation not found or user not authorized
            ApplicationError: If message sending fails
        """
        try:
            # Add user message to conversation
            conversation = await self._conversation_service.add_user_message(
                conversation_id=request.conversation_id,
                content=request.content
            )

            # Verify user owns the conversation
            if conversation.user_id != request.user_id:
                raise ValueError("User not authorized to send message in this conversation")

            # Get the AI model for this conversation
            ai_model = await self._ai_model_service._ai_model_repository.find_by_id(
                conversation.ai_model_id
            )
            if not ai_model:
                raise ValueError(f"AI model {conversation.ai_model_id} not found")

            # Prepare conversation history for AI
            conversation_history = await self._prepare_conversation_history(conversation)

            # Create AI prompt from user message
            ai_prompt = AIPrompt(
                content=request.content,
                prompt_type=PromptType.USER
            )

            # Generate AI response
            ai_response = await self._ai_service.generate_response(
                prompt=ai_prompt,
                model=ai_model,
                conversation_history=conversation_history
            )

            # Add assistant message to conversation
            updated_conversation = await self._conversation_service.add_assistant_message(
                conversation_id=request.conversation_id,
                content=ai_response.content,
                token_count=ai_response.token_count,
                cost=ai_response.cost
            )

            # Get the user and assistant messages
            user_message = conversation.messages[-1]  # Last message added was user message
            assistant_message = updated_conversation.messages[-1]  # Last message is assistant response

            # Return response
            return SendMessageResponse(
                user_message_id=user_message.id,
                assistant_message_id=assistant_message.id,
                assistant_content=ai_response.content,
                token_count=ai_response.token_count,
                cost=ai_response.cost,
                conversation_id=request.conversation_id
            )

        except ValueError as e:
            # Re-raise domain validation errors
            raise e
        except Exception as e:
            # Wrap other errors as application errors
            raise ApplicationError(f"Failed to send message: {str(e)}") from e

    async def _prepare_conversation_history(
        self,
        conversation
    ) -> List[Dict[str, str]]:
        """
        Prepare conversation history for AI service.

        Args:
            conversation: Conversation entity

        Returns:
            List of message dictionaries for AI service
        """
        history = []
        
        for message in conversation.messages[:-1]:  # Exclude the latest user message
            history.append({
                "role": message.role.value,
                "content": message.content
            })
        
        return history


class ApplicationError(Exception):
    """Base exception for application layer errors."""
    pass