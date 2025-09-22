"""
AI Service Interface.

This module defines the abstract interface for AI operations.
The implementation should be provided by the infrastructure layer.
"""

from abc import ABC, abstractmethod
from typing import List, Optional, Dict, Any
from uuid import UUID

from ...domain.entities.ai_model import AIModel
from ...domain.value_objects.ai_prompt import AIPrompt
from ...domain.value_objects.model_config import ModelConfig


class AIResponse:
    """Response object for AI operations."""

    def __init__(
        self,
        content: str,
        token_count: int,
        cost: float,
        model_id: UUID,
        metadata: Optional[Dict[str, Any]] = None
    ):
        """
        Initialize the AI response.

        Args:
            content: Generated content
            token_count: Number of tokens used
            cost: Cost of the operation
            model_id: ID of the model used
            metadata: Additional response metadata
        """
        self.content = content
        self.token_count = token_count
        self.cost = cost
        self.model_id = model_id
        self.metadata = metadata or {}


class AIService(ABC):
    """Abstract interface for AI operations."""

    @abstractmethod
    async def generate_response(
        self,
        prompt: AIPrompt,
        model: AIModel,
        conversation_history: Optional[List[Dict[str, str]]] = None,
        config_override: Optional[ModelConfig] = None
    ) -> AIResponse:
        """
        Generate a response using an AI model.

        Args:
            prompt: AI prompt to process
            model: AI model to use
            conversation_history: Previous conversation messages
            config_override: Optional configuration override

        Returns:
            AI response with generated content

        Raises:
            AIError: If generation fails
        """

    @abstractmethod
    async def estimate_tokens(self, text: str, model: AIModel) -> int:
        """
        Estimate the number of tokens for a given text.

        Args:
            text: Text to estimate tokens for
            model: AI model to use for estimation

        Returns:
            Estimated token count

        Raises:
            AIError: If estimation fails
        """

    @abstractmethod
    async def validate_prompt(self, prompt: AIPrompt, model: AIModel) -> bool:
        """
        Validate if a prompt is safe and acceptable for the model.

        Args:
            prompt: Prompt to validate
            model: AI model to validate against

        Returns:
            True if prompt is valid, False otherwise

        Raises:
            AIError: If validation fails
        """

    @abstractmethod
    async def check_model_availability(self, model: AIModel) -> bool:
        """
        Check if an AI model is available for use.

        Args:
            model: AI model to check

        Returns:
            True if model is available, False otherwise

        Raises:
            AIError: If availability check fails
        """


class AIError(Exception):
    """Exception raised for AI-related errors."""
    pass