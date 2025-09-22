"""
Password Hasher Implementation.

This module contains the implementation of the password hashing interface using bcrypt.
Service implementations are part of the infrastructure layer.
"""

import bcrypt
from ....core.application.interfaces.password_hasher import PasswordHasher


class BCryptPasswordHasher(PasswordHasher):
    """BCrypt implementation of PasswordHasher."""

    def __init__(self, rounds: int = 12):
        """
        Initialize the password hasher.

        Args:
            rounds: Number of rounds for bcrypt hashing (default: 12)
        """
        self._rounds = rounds

    async def hash_password(self, password: str) -> str:
        """
        Hash a password using bcrypt.

        Args:
            password: Plain text password to hash

        Returns:
            Hashed password string

        Raises:
            ValueError: If password is invalid
        """
        if not password:
            raise ValueError("Password cannot be empty")

        if len(password) < 8:
            raise ValueError("Password must be at least 8 characters long")

        if len(password) > 72:  # bcrypt limit
            raise ValueError("Password cannot be longer than 72 characters")

        # Generate salt and hash password
        salt = bcrypt.gensalt(rounds=self._rounds)
        hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
        return hashed.decode('utf-8')

    async def verify_password(self, password: str, hashed_password: str) -> bool:
        """
        Verify a password against its bcrypt hash.

        Args:
            password: Plain text password to verify
            hashed_password: Previously hashed password

        Returns:
            True if password matches hash, False otherwise

        Raises:
            ValueError: If password or hash is invalid
        """
        if not password:
            raise ValueError("Password cannot be empty")

        if not hashed_password:
            raise ValueError("Hashed password cannot be empty")

        try:
            return bcrypt.checkpw(
                password.encode('utf-8'),
                hashed_password.encode('utf-8')
            )
        except Exception as e:
            raise ValueError(f"Invalid password hash format: {str(e)}") from e