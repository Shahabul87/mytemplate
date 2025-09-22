"""
Email Service Interface.

This module defines the abstract interface for email operations.
The implementation should be provided by the infrastructure layer.
"""

from abc import ABC, abstractmethod
from typing import Optional


class EmailService(ABC):
    """Abstract interface for email operations."""

    @abstractmethod
    async def send_verification_email(
        self,
        email: str,
        name: str,
        verification_token: str
    ) -> bool:
        """
        Send an email verification message to a user.

        Args:
            email: Recipient's email address
            name: Recipient's name
            verification_token: Token for email verification

        Returns:
            True if email was sent successfully

        Raises:
            EmailError: If email sending fails
        """

    @abstractmethod
    async def send_password_reset_email(
        self,
        email: str,
        name: str,
        reset_token: str
    ) -> bool:
        """
        Send a password reset email to a user.

        Args:
            email: Recipient's email address
            name: Recipient's name
            reset_token: Token for password reset

        Returns:
            True if email was sent successfully

        Raises:
            EmailError: If email sending fails
        """

    @abstractmethod
    async def send_notification_email(
        self,
        email: str,
        name: str,
        subject: str,
        message: str,
        html_message: Optional[str] = None
    ) -> bool:
        """
        Send a general notification email to a user.

        Args:
            email: Recipient's email address
            name: Recipient's name
            subject: Email subject
            message: Plain text message
            html_message: Optional HTML message

        Returns:
            True if email was sent successfully

        Raises:
            EmailError: If email sending fails
        """


class EmailError(Exception):
    """Exception raised for email-related errors."""
    pass