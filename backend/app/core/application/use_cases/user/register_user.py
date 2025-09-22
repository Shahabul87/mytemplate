"""
Register User Use Case.

This module contains the application logic for user registration.
Use cases orchestrate domain entities and services to fulfill application requirements.
"""

from typing import Dict, Any
from uuid import UUID

from ....domain.entities.user import User
from ....domain.services.user_service import UserService
from ....domain.value_objects.email import Email
from ...interfaces.password_hasher import PasswordHasher
from ...interfaces.email_service import EmailService


class RegisterUserRequest:
    """Request object for user registration."""

    def __init__(self, email: str, name: str, password: str):
        """
        Initialize the registration request.

        Args:
            email: User's email address
            name: User's full name
            password: User's password (plain text)
        """
        self.email = email
        self.name = name
        self.password = password


class RegisterUserResponse:
    """Response object for user registration."""

    def __init__(self, user_id: UUID, email: str, name: str, is_verified: bool):
        """
        Initialize the registration response.

        Args:
            user_id: Unique identifier of the created user
            email: User's email address
            name: User's full name
            is_verified: Whether the user's email is verified
        """
        self.user_id = user_id
        self.email = email
        self.name = name
        self.is_verified = is_verified


class RegisterUserUseCase:
    """Use case for registering a new user."""

    def __init__(
        self,
        user_service: UserService,
        password_hasher: PasswordHasher,
        email_service: EmailService
    ):
        """
        Initialize the use case.

        Args:
            user_service: Domain service for user operations
            password_hasher: Service for hashing passwords
            email_service: Service for sending emails
        """
        self._user_service = user_service
        self._password_hasher = password_hasher
        self._email_service = email_service

    async def execute(self, request: RegisterUserRequest) -> RegisterUserResponse:
        """
        Execute the user registration use case.

        Args:
            request: Registration request data

        Returns:
            Registration response with user details

        Raises:
            ValueError: If email is invalid or user already exists
            ApplicationError: If registration fails
        """
        try:
            # Validate and create value objects
            email = Email(request.email)
            
            # Hash the password
            password_hash = await self._password_hasher.hash_password(request.password)

            # Register user through domain service
            user = await self._user_service.register_user(
                email=email,
                name=request.name,
                password_hash=password_hash
            )

            # Send verification email
            verification_token = await self._generate_verification_token(user.id)
            await self._email_service.send_verification_email(
                email=email.value,
                name=user.name,
                verification_token=verification_token
            )

            # Return response
            return RegisterUserResponse(
                user_id=user.id,
                email=user.email.value,
                name=user.name,
                is_verified=user.is_verified
            )

        except ValueError as e:
            # Re-raise domain validation errors
            raise e
        except Exception as e:
            # Wrap other errors as application errors
            raise ApplicationError(f"Failed to register user: {str(e)}") from e

    async def _generate_verification_token(self, user_id: UUID) -> str:
        """
        Generate a verification token for the user.

        Args:
            user_id: Unique identifier of the user

        Returns:
            Verification token string

        Note:
            This is a simplified implementation. In production, use a proper
            JWT token with expiration or a secure random token stored in cache/database.
        """
        import base64
        import json
        
        token_data = {
            "user_id": str(user_id),
            "action": "email_verification"
        }
        
        token_json = json.dumps(token_data)
        token_bytes = token_json.encode('utf-8')
        return base64.urlsafe_b64encode(token_bytes).decode('utf-8')


class ApplicationError(Exception):
    """Base exception for application layer errors."""
    pass