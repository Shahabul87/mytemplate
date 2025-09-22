"""
User domain service.

This module contains domain business logic for User entities.
Domain services encapsulate business operations that don't naturally fit within a single entity.
"""

from datetime import datetime
from typing import Optional
from uuid import UUID

from ..entities.user import User
from ..repositories.user_repository import UserRepository
from ..value_objects.email import Email


class UserService:
    """Domain service for User business logic."""

    def __init__(self, user_repository: UserRepository):
        """
        Initialize the user service.

        Args:
            user_repository: Repository for user data operations
        """
        self._user_repository = user_repository

    async def register_user(self, email: Email, name: str, password_hash: str) -> User:
        """
        Register a new user in the system.

        Args:
            email: User's email address
            name: User's full name
            password_hash: Hashed password

        Returns:
            Newly created User entity

        Raises:
            ValueError: If user with email already exists
            RepositoryError: If save operation fails
        """
        # Check if user already exists
        existing_user = await self._user_repository.find_by_email(email)
        if existing_user:
            raise ValueError(f"User with email {email.value} already exists")

        # Create new user entity
        user = User.create(
            email=email,
            name=name,
            password_hash=password_hash
        )

        # Save to repository
        return await self._user_repository.save(user)

    async def verify_user_email(self, user_id: UUID) -> User:
        """
        Mark a user's email as verified.

        Args:
            user_id: Unique identifier of the user

        Returns:
            Updated User entity with verified email

        Raises:
            ValueError: If user not found
            RepositoryError: If update operation fails
        """
        user = await self._user_repository.find_by_id(user_id)
        if not user:
            raise ValueError(f"User with ID {user_id} not found")

        # Update user verification status
        user.verify_email()

        # Save updated user
        return await self._user_repository.update(user)

    async def deactivate_user(self, user_id: UUID) -> User:
        """
        Deactivate a user account.

        Args:
            user_id: Unique identifier of the user

        Returns:
            Updated User entity with deactivated status

        Raises:
            ValueError: If user not found
            RepositoryError: If update operation fails
        """
        user = await self._user_repository.find_by_id(user_id)
        if not user:
            raise ValueError(f"User with ID {user_id} not found")

        # Deactivate user
        user.deactivate()

        # Save updated user
        return await self._user_repository.update(user)

    async def reactivate_user(self, user_id: UUID) -> User:
        """
        Reactivate a deactivated user account.

        Args:
            user_id: Unique identifier of the user

        Returns:
            Updated User entity with active status

        Raises:
            ValueError: If user not found
            RepositoryError: If update operation fails
        """
        user = await self._user_repository.find_by_id(user_id)
        if not user:
            raise ValueError(f"User with ID {user_id} not found")

        # Reactivate user
        user.activate()

        # Save updated user
        return await self._user_repository.update(user)

    async def update_user_profile(
        self, 
        user_id: UUID, 
        name: Optional[str] = None,
        email: Optional[Email] = None
    ) -> User:
        """
        Update user profile information.

        Args:
            user_id: Unique identifier of the user
            name: New name (if provided)
            email: New email address (if provided)

        Returns:
            Updated User entity

        Raises:
            ValueError: If user not found or email already exists
            RepositoryError: If update operation fails
        """
        user = await self._user_repository.find_by_id(user_id)
        if not user:
            raise ValueError(f"User with ID {user_id} not found")

        # Check if new email already exists
        if email and email != user.email:
            existing_user = await self._user_repository.find_by_email(email)
            if existing_user:
                raise ValueError(f"User with email {email.value} already exists")

        # Update user fields
        if name:
            user.update_name(name)
        
        if email:
            user.update_email(email)

        # Save updated user
        return await self._user_repository.update(user)

    async def can_user_access_ai_features(self, user_id: UUID) -> bool:
        """
        Check if a user can access AI features.

        Args:
            user_id: Unique identifier of the user

        Returns:
            True if user can access AI features, False otherwise

        Raises:
            ValueError: If user not found
            RepositoryError: If query operation fails
        """
        user = await self._user_repository.find_by_id(user_id)
        if not user:
            raise ValueError(f"User with ID {user_id} not found")

        return user.can_access_ai_features()

    async def update_last_login(self, user_id: UUID) -> User:
        """
        Update user's last login timestamp.

        Args:
            user_id: Unique identifier of the user

        Returns:
            Updated User entity

        Raises:
            ValueError: If user not found
            RepositoryError: If update operation fails
        """
        user = await self._user_repository.find_by_id(user_id)
        if not user:
            raise ValueError(f"User with ID {user_id} not found")

        # Update last login timestamp
        user.update_last_login(datetime.utcnow())

        # Save updated user
        return await self._user_repository.update(user)