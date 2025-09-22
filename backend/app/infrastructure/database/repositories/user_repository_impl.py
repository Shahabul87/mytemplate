"""
User Repository Implementation.

This module contains the SQLAlchemy implementation of the User repository interface.
Repository implementations are part of the infrastructure layer.
"""

from typing import List, Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from .....core.domain.entities.user import User
from .....core.domain.repositories.user_repository import UserRepository
from .....core.domain.value_objects.email import Email
from ..models.user_model import UserModel


class UserRepositoryImpl(UserRepository):
    """SQLAlchemy implementation of UserRepository."""

    def __init__(self, session: AsyncSession):
        """
        Initialize the repository.

        Args:
            session: Database session
        """
        self._session = session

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
        try:
            user_model = UserModel.from_domain(user)
            self._session.add(user_model)
            await self._session.commit()
            await self._session.refresh(user_model)
            return user_model.to_domain()
        except IntegrityError as e:
            await self._session.rollback()
            if "unique constraint" in str(e).lower():
                raise ValueError("User with this email already exists")
            raise RepositoryError(f"Failed to save user: {str(e)}") from e
        except Exception as e:
            await self._session.rollback()
            raise RepositoryError(f"Failed to save user: {str(e)}") from e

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
        try:
            stmt = select(UserModel).where(UserModel.id == user_id)
            result = await self._session.execute(stmt)
            user_model = result.scalar_one_or_none()
            return user_model.to_domain() if user_model else None
        except Exception as e:
            raise RepositoryError(f"Failed to find user by id: {str(e)}") from e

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
        try:
            stmt = select(UserModel).where(UserModel.email == email.value)
            result = await self._session.execute(stmt)
            user_model = result.scalar_one_or_none()
            return user_model.to_domain() if user_model else None
        except Exception as e:
            raise RepositoryError(f"Failed to find user by email: {str(e)}") from e

    async def find_all_active(self) -> List[User]:
        """
        Find all active users.

        Returns:
            List of active user entities

        Raises:
            RepositoryError: If query operation fails
        """
        try:
            stmt = select(UserModel).where(UserModel.is_active == True)
            result = await self._session.execute(stmt)
            user_models = result.scalars().all()
            return [user_model.to_domain() for user_model in user_models]
        except Exception as e:
            raise RepositoryError(f"Failed to find active users: {str(e)}") from e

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
        try:
            stmt = select(UserModel).where(UserModel.id == user.id)
            result = await self._session.execute(stmt)
            user_model = result.scalar_one_or_none()
            
            if not user_model:
                raise ValueError(f"User with ID {user.id} not found")

            user_model.update_from_domain(user)
            await self._session.commit()
            await self._session.refresh(user_model)
            return user_model.to_domain()
        except ValueError:
            raise
        except IntegrityError as e:
            await self._session.rollback()
            if "unique constraint" in str(e).lower():
                raise ValueError("User with this email already exists")
            raise RepositoryError(f"Failed to update user: {str(e)}") from e
        except Exception as e:
            await self._session.rollback()
            raise RepositoryError(f"Failed to update user: {str(e)}") from e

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
        try:
            stmt = select(UserModel).where(UserModel.id == user_id)
            result = await self._session.execute(stmt)
            user_model = result.scalar_one_or_none()
            
            if not user_model:
                return False

            await self._session.delete(user_model)
            await self._session.commit()
            return True
        except Exception as e:
            await self._session.rollback()
            raise RepositoryError(f"Failed to delete user: {str(e)}") from e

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
        try:
            stmt = select(UserModel.id).where(UserModel.email == email.value)
            result = await self._session.execute(stmt)
            return result.scalar_one_or_none() is not None
        except Exception as e:
            raise RepositoryError(f"Failed to check user existence: {str(e)}") from e


class RepositoryError(Exception):
    """Exception raised for repository-related errors."""
    pass