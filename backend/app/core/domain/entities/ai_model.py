"""
AI Model domain entity.

This module contains the AI Model entity which represents different AI models
and their configurations in our domain.
"""
from datetime import datetime
from enum import Enum
from typing import Dict, Optional, Any
from uuid import UUID, uuid4


class ModelProvider(Enum):
    """Enumeration of supported AI model providers."""
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    HUGGINGFACE = "huggingface"


class ModelCapability(Enum):
    """Enumeration of AI model capabilities."""
    TEXT_GENERATION = "text_generation"
    CODE_GENERATION = "code_generation"
    CONVERSATION = "conversation"
    SUMMARIZATION = "summarization"
    TRANSLATION = "translation"
    ANALYSIS = "analysis"


class AIModel:
    """
    AI Model domain entity representing an AI model configuration.

    This entity encapsulates the business rules and invariants for AI models.
    It's framework-agnostic and contains pure business logic.
    """

    def __init__(
        self,
        name: str,
        provider: ModelProvider,
        model_identifier: str,
        capabilities: list[ModelCapability],
        model_id: Optional[UUID] = None,
        description: Optional[str] = None,
        max_tokens: int = 4096,
        cost_per_token: float = 0.0,
        is_active: bool = True,
        configuration: Optional[Dict[str, Any]] = None,
        created_at: Optional[datetime] = None,
        updated_at: Optional[datetime] = None,
    ) -> None:
        """
        Initialize an AI Model entity.

        Args:
            name: Human-readable name of the model
            provider: The AI provider (OpenAI, Anthropic, etc.)
            model_identifier: Provider-specific model identifier
            capabilities: List of model capabilities
            model_id: Unique identifier (generated if not provided)
            description: Optional description of the model
            max_tokens: Maximum tokens the model can handle
            cost_per_token: Cost per token for this model
            is_active: Whether the model is currently available
            configuration: Additional configuration parameters
            created_at: When the model was created
            updated_at: When the model was last updated
        """
        self._id = model_id or uuid4()
        self._name = self._validate_name(name)
        self._provider = provider
        self._model_identifier = self._validate_model_identifier(model_identifier)
        self._capabilities = list(set(capabilities))  # Remove duplicates
        self._description = description
        self._max_tokens = self._validate_max_tokens(max_tokens)
        self._cost_per_token = self._validate_cost_per_token(cost_per_token)
        self._is_active = is_active
        self._configuration = configuration or {}
        self._created_at = created_at or datetime.utcnow()
        self._updated_at = updated_at or datetime.utcnow()

    @property
    def id(self) -> UUID:
        """Get model ID."""
        return self._id

    @property
    def name(self) -> str:
        """Get model name."""
        return self._name

    @property
    def provider(self) -> ModelProvider:
        """Get model provider."""
        return self._provider

    @property
    def model_identifier(self) -> str:
        """Get provider-specific model identifier."""
        return self._model_identifier

    @property
    def capabilities(self) -> list[ModelCapability]:
        """Get model capabilities."""
        return self._capabilities.copy()

    @property
    def description(self) -> Optional[str]:
        """Get model description."""
        return self._description

    @property
    def max_tokens(self) -> int:
        """Get maximum tokens."""
        return self._max_tokens

    @property
    def cost_per_token(self) -> float:
        """Get cost per token."""
        return self._cost_per_token

    @property
    def is_active(self) -> bool:
        """Check if model is active."""
        return self._is_active

    @property
    def configuration(self) -> Dict[str, Any]:
        """Get model configuration."""
        return self._configuration.copy()

    @property
    def created_at(self) -> datetime:
        """Get creation timestamp."""
        return self._created_at

    @property
    def updated_at(self) -> datetime:
        """Get last update timestamp."""
        return self._updated_at

    def update_name(self, new_name: str) -> None:
        """
        Update model name.

        Args:
            new_name: New name for the model

        Raises:
            ValueError: If name is invalid
        """
        self._name = self._validate_name(new_name)
        self._touch()

    def update_description(self, new_description: Optional[str]) -> None:
        """
        Update model description.

        Args:
            new_description: New description for the model
        """
        self._description = new_description
        self._touch()

    def add_capability(self, capability: ModelCapability) -> None:
        """
        Add a new capability to the model.

        Args:
            capability: The capability to add
        """
        if capability not in self._capabilities:
            self._capabilities.append(capability)
            self._touch()

    def remove_capability(self, capability: ModelCapability) -> None:
        """
        Remove a capability from the model.

        Args:
            capability: The capability to remove

        Raises:
            ValueError: If trying to remove the last capability
        """
        if len(self._capabilities) <= 1:
            raise ValueError("Model must have at least one capability")

        if capability in self._capabilities:
            self._capabilities.remove(capability)
            self._touch()

    def update_max_tokens(self, new_max_tokens: int) -> None:
        """
        Update maximum tokens.

        Args:
            new_max_tokens: New maximum token limit

        Raises:
            ValueError: If max_tokens is invalid
        """
        self._max_tokens = self._validate_max_tokens(new_max_tokens)
        self._touch()

    def update_cost_per_token(self, new_cost: float) -> None:
        """
        Update cost per token.

        Args:
            new_cost: New cost per token

        Raises:
            ValueError: If cost is invalid
        """
        self._cost_per_token = self._validate_cost_per_token(new_cost)
        self._touch()

    def activate(self) -> None:
        """Activate the model."""
        self._is_active = True
        self._touch()

    def deactivate(self) -> None:
        """Deactivate the model."""
        self._is_active = False
        self._touch()

    def update_configuration(self, new_config: Dict[str, Any]) -> None:
        """
        Update model configuration.

        Args:
            new_config: New configuration parameters
        """
        self._configuration = new_config.copy()
        self._touch()

    def has_capability(self, capability: ModelCapability) -> bool:
        """
        Check if model has a specific capability.

        Args:
            capability: The capability to check

        Returns:
            True if model has the capability, False otherwise
        """
        return capability in self._capabilities

    def can_handle_conversation(self) -> bool:
        """
        Check if model can handle conversations.

        Returns:
            True if model supports conversation capability
        """
        return self.has_capability(ModelCapability.CONVERSATION)

    def estimate_cost(self, token_count: int) -> float:
        """
        Estimate cost for a given number of tokens.

        Args:
            token_count: Number of tokens to estimate cost for

        Returns:
            Estimated cost in dollars
        """
        return token_count * self._cost_per_token

    def can_handle_tokens(self, token_count: int) -> bool:
        """
        Check if model can handle the specified number of tokens.

        Args:
            token_count: Number of tokens to check

        Returns:
            True if model can handle the token count, False otherwise
        """
        return token_count <= self._max_tokens

    def _validate_name(self, name: str) -> str:
        """
        Validate model name.

        Args:
            name: Name to validate

        Returns:
            Normalized name

        Raises:
            ValueError: If name is invalid
        """
        if not name or len(name.strip()) < 1:
            raise ValueError("Model name cannot be empty")

        if len(name.strip()) > 100:
            raise ValueError("Model name must be less than 100 characters")

        return name.strip()

    def _validate_model_identifier(self, identifier: str) -> str:
        """
        Validate model identifier.

        Args:
            identifier: Identifier to validate

        Returns:
            Normalized identifier

        Raises:
            ValueError: If identifier is invalid
        """
        if not identifier or len(identifier.strip()) < 1:
            raise ValueError("Model identifier cannot be empty")

        return identifier.strip()

    def _validate_max_tokens(self, max_tokens: int) -> int:
        """
        Validate maximum tokens.

        Args:
            max_tokens: Token limit to validate

        Returns:
            Validated token limit

        Raises:
            ValueError: If max_tokens is invalid
        """
        if max_tokens <= 0:
            raise ValueError("Max tokens must be greater than 0")

        if max_tokens > 1_000_000:  # Reasonable upper limit
            raise ValueError("Max tokens exceeds reasonable limit")

        return max_tokens

    def _validate_cost_per_token(self, cost: float) -> float:
        """
        Validate cost per token.

        Args:
            cost: Cost to validate

        Returns:
            Validated cost

        Raises:
            ValueError: If cost is invalid
        """
        if cost < 0:
            raise ValueError("Cost per token cannot be negative")

        return cost

    def _touch(self) -> None:
        """Update the last modified timestamp."""
        self._updated_at = datetime.utcnow()

    def __eq__(self, other: object) -> bool:
        """Check equality based on model ID."""
        if not isinstance(other, AIModel):
            return NotImplemented
        return self._id == other._id

    def __hash__(self) -> int:
        """Hash based on model ID."""
        return hash(self._id)

    def __repr__(self) -> str:
        """String representation of the AI model."""
        return f"AIModel(id={self._id}, name='{self._name}', provider={self._provider.value})"