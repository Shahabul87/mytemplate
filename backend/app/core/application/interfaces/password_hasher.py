"""
Password Hasher Interface.

This module defines the abstract interface for password hashing operations.
The implementation should be provided by the infrastructure layer.
"""

from abc import ABC, abstractmethod


class PasswordHasher(ABC):
    """Abstract interface for password hashing operations."""

    @abstractmethod
    async def hash_password(self, password: str) -> str:
        """
        Hash a password using a secure hashing algorithm.

        Args:
            password: Plain text password to hash

        Returns:
            Hashed password string

        Raises:
            ValueError: If password is invalid
        """

    @abstractmethod
    async def verify_password(self, password: str, hashed_password: str) -> bool:
        """
        Verify a password against its hash.

        Args:
            password: Plain text password to verify
            hashed_password: Previously hashed password

        Returns:
            True if password matches hash, False otherwise

        Raises:
            ValueError: If password or hash is invalid
        """