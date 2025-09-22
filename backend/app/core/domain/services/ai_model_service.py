"""
AI Model domain service.

This module contains domain business logic for AI Model entities.
Domain services encapsulate business operations that don't naturally fit within a single entity.
"""

from typing import List, Optional
from uuid import UUID

from ..entities.ai_model import AIModel, ModelCapability, ModelProvider
from ..repositories.ai_model_repository import AIModelRepository
from ..value_objects.model_config import ModelConfig


class AIModelService:
    """Domain service for AI Model business logic."""

    def __init__(self, ai_model_repository: AIModelRepository):
        """
        Initialize the AI model service.

        Args:
            ai_model_repository: Repository for AI model data operations
        """
        self._ai_model_repository = ai_model_repository

    async def register_model(
        self,
        name: str,
        provider: ModelProvider,
        capabilities: List[ModelCapability],
        max_tokens: int,
        cost_per_token: float,
        model_config: ModelConfig
    ) -> AIModel:
        """
        Register a new AI model in the system.

        Args:
            name: Model name
            provider: AI provider
            capabilities: List of model capabilities
            max_tokens: Maximum tokens supported
            cost_per_token: Cost per token
            model_config: Model configuration

        Returns:
            Newly created AIModel entity

        Raises:
            ValueError: If model with name already exists
            RepositoryError: If save operation fails
        """
        # Check if model already exists
        existing_model = await self._ai_model_repository.find_by_name(name)
        if existing_model:
            raise ValueError(f"AI model with name {name} already exists")

        # Create new AI model entity
        ai_model = AIModel.create(
            name=name,
            provider=provider,
            capabilities=capabilities,
            max_tokens=max_tokens,
            cost_per_token=cost_per_token,
            model_config=model_config
        )

        # Save to repository
        return await self._ai_model_repository.save(ai_model)

    async def get_models_by_capability(self, capability: ModelCapability) -> List[AIModel]:
        """
        Get all AI models that support a specific capability.

        Args:
            capability: Required capability

        Returns:
            List of AI models supporting the capability

        Raises:
            RepositoryError: If query operation fails
        """
        return await self._ai_model_repository.find_by_capability(capability)

    async def get_models_by_provider(self, provider: ModelProvider) -> List[AIModel]:
        """
        Get all AI models from a specific provider.

        Args:
            provider: AI provider

        Returns:
            List of AI models from the provider

        Raises:
            RepositoryError: If query operation fails
        """
        return await self._ai_model_repository.find_by_provider(provider)

    async def find_best_model_for_task(
        self,
        required_capabilities: List[ModelCapability],
        max_cost_per_token: Optional[float] = None,
        preferred_provider: Optional[ModelProvider] = None
    ) -> Optional[AIModel]:
        """
        Find the best AI model for a specific task based on requirements.

        Args:
            required_capabilities: List of required capabilities
            max_cost_per_token: Maximum acceptable cost per token
            preferred_provider: Preferred AI provider

        Returns:
            Best matching AI model or None if no match found

        Raises:
            RepositoryError: If query operation fails
        """
        all_models = await self._ai_model_repository.find_all_active()
        
        # Filter models that support all required capabilities
        suitable_models = []
        for model in all_models:
            if all(cap in model.capabilities for cap in required_capabilities):
                # Check cost constraint
                if max_cost_per_token and model.cost_per_token > max_cost_per_token:
                    continue
                suitable_models.append(model)

        if not suitable_models:
            return None

        # Prefer models from specified provider
        if preferred_provider:
            preferred_models = [m for m in suitable_models if m.provider == preferred_provider]
            if preferred_models:
                suitable_models = preferred_models

        # Sort by cost (lowest first) and return the best option
        suitable_models.sort(key=lambda m: m.cost_per_token)
        return suitable_models[0]

    async def estimate_cost(
        self,
        model_id: UUID,
        estimated_tokens: int
    ) -> float:
        """
        Estimate the cost for using a model with a specific number of tokens.

        Args:
            model_id: Unique identifier of the AI model
            estimated_tokens: Number of tokens expected to be used

        Returns:
            Estimated cost

        Raises:
            ValueError: If model not found or invalid token count
            RepositoryError: If query operation fails
        """
        model = await self._ai_model_repository.find_by_id(model_id)
        if not model:
            raise ValueError(f"AI model with ID {model_id} not found")

        if estimated_tokens <= 0:
            raise ValueError("Token count must be positive")

        return model.estimate_cost(estimated_tokens)

    async def validate_token_limit(
        self,
        model_id: UUID,
        token_count: int
    ) -> bool:
        """
        Validate if a token count is within the model's limits.

        Args:
            model_id: Unique identifier of the AI model
            token_count: Number of tokens to validate

        Returns:
            True if within limits, False otherwise

        Raises:
            ValueError: If model not found
            RepositoryError: If query operation fails
        """
        model = await self._ai_model_repository.find_by_id(model_id)
        if not model:
            raise ValueError(f"AI model with ID {model_id} not found")

        return model.validate_token_limit(token_count)

    async def update_model_config(
        self,
        model_id: UUID,
        new_config: ModelConfig
    ) -> AIModel:
        """
        Update the configuration of an AI model.

        Args:
            model_id: Unique identifier of the AI model
            new_config: New model configuration

        Returns:
            Updated AI model entity

        Raises:
            ValueError: If model not found
            RepositoryError: If update operation fails
        """
        model = await self._ai_model_repository.find_by_id(model_id)
        if not model:
            raise ValueError(f"AI model with ID {model_id} not found")

        # Update model configuration
        model.update_config(new_config)

        # Save updated model
        return await self._ai_model_repository.update(model)

    async def deactivate_model(self, model_id: UUID) -> AIModel:
        """
        Deactivate an AI model.

        Args:
            model_id: Unique identifier of the AI model

        Returns:
            Updated AI model entity

        Raises:
            ValueError: If model not found
            RepositoryError: If update operation fails
        """
        model = await self._ai_model_repository.find_by_id(model_id)
        if not model:
            raise ValueError(f"AI model with ID {model_id} not found")

        # Deactivate model
        model.deactivate()

        # Save updated model
        return await self._ai_model_repository.update(model)

    async def activate_model(self, model_id: UUID) -> AIModel:
        """
        Activate an AI model.

        Args:
            model_id: Unique identifier of the AI model

        Returns:
            Updated AI model entity

        Raises:
            ValueError: If model not found
            RepositoryError: If update operation fails
        """
        model = await self._ai_model_repository.find_by_id(model_id)
        if not model:
            raise ValueError(f"AI model with ID {model_id} not found")

        # Activate model
        model.activate()

        # Save updated model
        return await self._ai_model_repository.update(model)