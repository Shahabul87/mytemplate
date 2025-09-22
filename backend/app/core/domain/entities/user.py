"""
User domain entity.

This module contains the User entity which represents the core user business object
in our domain. It's independent of any framework or external dependencies.
"""
from datetime import datetime
from typing import Optional
from uuid import UUID, uuid4


class User:
    """
    User domain entity representing a user in the system.

    This entity encapsulates the business rules and invariants for users.
    It's framework-agnostic and contains pure business logic.
    """

    def __init__(
        self,
        email: str,
        name: str,
        hashed_password: str,
        user_id: Optional[UUID] = None,
        is_active: bool = True,
        is_verified: bool = False,
        created_at: Optional[datetime] = None,
        updated_at: Optional[datetime] = None,
    ) -> None:
        """
        Initialize a User entity.

        Args:
            email: User's email address (must be unique)
            name: User's display name
            hashed_password: Securely hashed password
            user_id: Unique identifier (generated if not provided)
            is_active: Whether the user account is active
            is_verified: Whether the user's email is verified
            created_at: When the user was created
            updated_at: When the user was last updated
        """
        self._id = user_id or uuid4()
        self._email = self._validate_email(email)
        self._name = self._validate_name(name)
        self._hashed_password = hashed_password
        self._is_active = is_active
        self._is_verified = is_verified
        self._created_at = created_at or datetime.utcnow()
        self._updated_at = updated_at or datetime.utcnow()

    @property
    def id(self) -> UUID:
        """Get user ID."""
        return self._id

    @property
    def email(self) -> str:
        """Get user email."""
        return self._email

    @property
    def name(self) -> str:
        """Get user name."""
        return self._name

    @property
    def hashed_password(self) -> str:
        """Get hashed password."""
        return self._hashed_password

    @property
    def is_active(self) -> bool:
        """Check if user is active."""
        return self._is_active

    @property
    def is_verified(self) -> bool:
        """Check if user is verified."""
        return self._is_verified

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
        Update user's name.

        Args:
            new_name: New name for the user

        Raises:
            ValueError: If name is invalid
        """
        self._name = self._validate_name(new_name)
        self._touch()

    def update_email(self, new_email: str) -> None:
        """
        Update user's email.

        Args:
            new_email: New email for the user

        Raises:
            ValueError: If email is invalid
        """
        self._email = self._validate_email(new_email)
        self._is_verified = False  # Reset verification status
        self._touch()

    def update_password(self, new_hashed_password: str) -> None:
        """
        Update user's password.

        Args:
            new_hashed_password: New hashed password
        """
        self._hashed_password = new_hashed_password
        self._touch()

    def activate(self) -> None:
        """Activate the user account."""
        self._is_active = True
        self._touch()

    def deactivate(self) -> None:
        """Deactivate the user account."""
        self._is_active = False
        self._touch()

    def verify_email(self) -> None:
        """Mark user's email as verified."""
        self._is_verified = True
        self._touch()

    def can_access_ai_features(self) -> bool:
        """
        Check if user can access AI features.

        Business rule: Only active and verified users can use AI features.

        Returns:
            True if user can access AI features, False otherwise
        """
        return self._is_active and self._is_verified

    def _validate_email(self, email: str) -> str:
        """
        Validate email format.

        Args:
            email: Email to validate

        Returns:
            Normalized email

        Raises:
            ValueError: If email is invalid
        """
        if not email or "@" not in email:
            raise ValueError("Invalid email format")

        return email.lower().strip()

    def _validate_name(self, name: str) -> str:
        """
        Validate user name.

        Args:
            name: Name to validate

        Returns:
            Normalized name

        Raises:
            ValueError: If name is invalid
        """
        if not name or len(name.strip()) < 2:
            raise ValueError("Name must be at least 2 characters long")

        if len(name.strip()) > 100:
            raise ValueError("Name must be less than 100 characters")

        return name.strip()

    def _touch(self) -> None:
        """Update the last modified timestamp."""
        self._updated_at = datetime.utcnow()

    def __eq__(self, other: object) -> bool:
        """Check equality based on user ID."""
        if not isinstance(other, User):
            return NotImplemented
        return self._id == other._id

    def __hash__(self) -> int:
        """Hash based on user ID."""
        return hash(self._id)

    def __repr__(self) -> str:
        """String representation of the user."""
        return f"User(id={self._id}, email='{self._email}', name='{self._name}')"