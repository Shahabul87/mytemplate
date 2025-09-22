"""
User repository interface.

This module defines the abstract interface for user data persistence operations.
The implementation should be provided by the infrastructure layer.
"""

from abc import ABC, abstractmethod
from typing import List, Optional
from uuid import UUID

from ..entities.user import User
from ..value_objects.email import Email


class UserRepository(ABC):
    """Abstract repository interface for User entity operations."""

    @abstractmethod
    async def save(self, user: User) -> User:
        """
        Save a user entity to the repository.

        Args:
            user: User entity to save

        Returns:
            Saved user entity with updated metadata

        Raises:
            RepositoryError: If save operation fails
        """

    @abstractmethod
    async def find_by_id(self, user_id: UUID) -> Optional[User]:
        """
        Find a user by their unique identifier.

        Args:
            user_id: Unique identifier of the user

        Returns:
            User entity if found, None otherwise

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def find_by_email(self, email: Email) -> Optional[User]:
        """
        Find a user by their email address.

        Args:
            email: Email address to search for

        Returns:
            User entity if found, None otherwise

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def find_all_active(self) -> List[User]:
        """
        Find all active users.

        Returns:
            List of active user entities

        Raises:
            RepositoryError: If query operation fails
        """

    @abstractmethod
    async def update(self, user: User) -> User:
        """
        Update an existing user entity.

        Args:
            user: User entity with updated data

        Returns:
            Updated user entity

        Raises:
            RepositoryError: If user not found or update fails
        """

    @abstractmethod
    async def delete(self, user_id: UUID) -> bool:
        """
        Delete a user by their unique identifier.

        Args:
            user_id: Unique identifier of the user to delete

        Returns:
            True if user was deleted, False if not found

        Raises:
            RepositoryError: If delete operation fails
        """

    @abstractmethod
    async def exists_by_email(self, email: Email) -> bool:
        """
        Check if a user exists with the given email.

        Args:
            email: Email address to check

        Returns:
            True if user exists, False otherwise

        Raises:
            RepositoryError: If query operation fails
        """