"""
AI Model repository interface.

This module defines the abstract interface for AI model data persistence operations.
The implementation should be provided by the infrastructure layer.
"""

from abc import ABC, abstractmethod
from typing import List, Optional
from uuid import UUID

from ..entities.ai_model import AIModel, ModelCapability, ModelProvider


class AIModelRepository(ABC):
    """Abstract repository interface for AIModel entity operations."""

    @abstractmethod
    async def save(self, model: AIModel) -> AIModel:
        """
        Save an AI model entity to the repository.

        Args:
            model: AIModel entity to save

        Returns:
            Saved AI model entity with updated metadata

        Raises:
            RepositoryError: If save operation fails
        """

    @abstractmethod
    async def find_by_id(self, model_id: UUID) -> Optional[AIModel]:
        """
        Find an AI model by its unique identifier.

        Args:
            model_id: Unique identifier of the AI model

        Returns:
            AIModel entity if found, None otherwise

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def find_by_name(self, name: str) -> Optional[AIModel]:
        """
        Find an AI model by its name.

        Args:
            name: Name of the AI model

        Returns:
            AIModel entity if found, None otherwise

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def find_by_provider(self, provider: ModelProvider) -> List[AIModel]:
        """
        Find all AI models by provider.

        Args:
            provider: Model provider to filter by

        Returns:
            List of AIModel entities from the specified provider

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def find_by_capability(self, capability: ModelCapability) -> List[AIModel]:
        """
        Find all AI models that support a specific capability.

        Args:
            capability: Capability to filter by

        Returns:
            List of AIModel entities supporting the capability

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def find_all_active(self) -> List[AIModel]:
        """
        Find all active AI models.

        Returns:
            List of active AIModel entities

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def update(self, model: AIModel) -> AIModel:
        """
        Update an existing AI model entity.

        Args:
            model: AIModel entity with updated data

        Returns:
            Updated AI model entity

        Raises:
            RepositoryError: If model not found or update fails
        """

    @abstractmethod
    async def delete(self, model_id: UUID) -> bool:
        """
        Delete an AI model by its unique identifier.

        Args:
            model_id: Unique identifier of the AI model to delete

        Returns:
            True if model was deleted, False if not found

        Raises:
            RepositoryError: If delete operation fails
        """

    @abstractmethod
    async def exists_by_name(self, name: str) -> bool:
        """
        Check if an AI model exists with the given name.

        Args:
            name: Model name to check

        Returns:
            True if model exists, False otherwise

        Raises:
            RepositoryError: If query operation fails
        """