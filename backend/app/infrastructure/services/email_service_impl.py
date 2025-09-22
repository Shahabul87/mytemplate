"""
Email Service Implementation.

This module contains the implementation of the email service interface.
Service implementations are part of the infrastructure layer.
"""

import logging
from typing import Optional
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import aiosmtplib

from ....core.application.interfaces.email_service import EmailService, EmailError


logger = logging.getLogger(__name__)


class SMTPEmailService(EmailService):
    """SMTP implementation of EmailService."""

    def __init__(
        self,
        smtp_host: str,
        smtp_port: int,
        smtp_username: str,
        smtp_password: str,
        from_email: str,
        from_name: str = "TaxoMind AI",
        use_tls: bool = True
    ):
        """
        Initialize the email service.

        Args:
            smtp_host: SMTP server hostname
            smtp_port: SMTP server port
            smtp_username: SMTP username
            smtp_password: SMTP password
            from_email: Sender email address
            from_name: Sender name
            use_tls: Whether to use TLS encryption
        """
        self._smtp_host = smtp_host
        self._smtp_port = smtp_port
        self._smtp_username = smtp_username
        self._smtp_password = smtp_password
        self._from_email = from_email
        self._from_name = from_name
        self._use_tls = use_tls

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
        subject = "Verify Your Email Address - TaxoMind AI"
        
        # Create verification URL (would be configured based on environment)
        verification_url = f"https://app.taxomind.com/verify-email?token={verification_token}"
        
        html_message = f"""
        <html>
        <body>
            <h2>Welcome to TaxoMind AI, {name}!</h2>
            <p>Thank you for registering with TaxoMind AI. To complete your registration, please verify your email address by clicking the button below:</p>
            <p style="text-align: center; margin: 30px 0;">
                <a href="{verification_url}" 
                   style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                   Verify Email Address
                </a>
            </p>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p><a href="{verification_url}">{verification_url}</a></p>
            <p>This verification link will expire in 24 hours for security reasons.</p>
            <p>If you didn't create an account with TaxoMind AI, please ignore this email.</p>
            <hr>
            <p><small>Best regards,<br>The TaxoMind AI Team</small></p>
        </body>
        </html>
        """
        
        text_message = f"""
        Welcome to TaxoMind AI, {name}!
        
        Thank you for registering with TaxoMind AI. To complete your registration, please verify your email address by visiting this link:
        
        {verification_url}
        
        This verification link will expire in 24 hours for security reasons.
        
        If you didn't create an account with TaxoMind AI, please ignore this email.
        
        Best regards,
        The TaxoMind AI Team
        """

        return await self.send_notification_email(
            email=email,
            name=name,
            subject=subject,
            message=text_message,
            html_message=html_message
        )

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
        subject = "Reset Your Password - TaxoMind AI"
        
        # Create reset URL (would be configured based on environment)
        reset_url = f"https://app.taxomind.com/reset-password?token={reset_token}"
        
        html_message = f"""
        <html>
        <body>
            <h2>Password Reset Request</h2>
            <p>Hello {name},</p>
            <p>We received a request to reset your password for your TaxoMind AI account. Click the button below to reset your password:</p>
            <p style="text-align: center; margin: 30px 0;">
                <a href="{reset_url}" 
                   style="background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                   Reset Password
                </a>
            </p>
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p><a href="{reset_url}">{reset_url}</a></p>
            <p>This password reset link will expire in 1 hour for security reasons.</p>
            <p>If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>
            <hr>
            <p><small>Best regards,<br>The TaxoMind AI Team</small></p>
        </body>
        </html>
        """
        
        text_message = f"""
        Password Reset Request
        
        Hello {name},
        
        We received a request to reset your password for your TaxoMind AI account. Visit this link to reset your password:
        
        {reset_url}
        
        This password reset link will expire in 1 hour for security reasons.
        
        If you didn't request a password reset, please ignore this email. Your password will remain unchanged.
        
        Best regards,
        The TaxoMind AI Team
        """

        return await self.send_notification_email(
            email=email,
            name=name,
            subject=subject,
            message=text_message,
            html_message=html_message
        )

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
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{self._from_name} <{self._from_email}>"
            msg['To'] = email

            # Add plain text part
            text_part = MIMEText(message, 'plain')
            msg.attach(text_part)

            # Add HTML part if provided
            if html_message:
                html_part = MIMEText(html_message, 'html')
                msg.attach(html_part)

            # Send email
            await aiosmtplib.send(
                msg,
                hostname=self._smtp_host,
                port=self._smtp_port,
                username=self._smtp_username,
                password=self._smtp_password,
                use_tls=self._use_tls
            )

            logger.info(f"Email sent successfully to {email}")
            return True

        except Exception as e:
            logger.error(f"Failed to send email to {email}: {str(e)}")
            raise EmailError(f"Failed to send email: {str(e)}") from e


class MockEmailService(EmailService):
    """Mock implementation of EmailService for testing."""

    def __init__(self):
        """Initialize the mock email service."""
        self.sent_emails = []

    async def send_verification_email(
        self,
        email: str,
        name: str,
        verification_token: str
    ) -> bool:
        """Mock implementation that logs the email instead of sending."""
        self.sent_emails.append({
            "type": "verification",
            "email": email,
            "name": name,
            "verification_token": verification_token
        })
        logger.info(f"Mock: Verification email sent to {email}")
        return True

    async def send_password_reset_email(
        self,
        email: str,
        name: str,
        reset_token: str
    ) -> bool:
        """Mock implementation that logs the email instead of sending."""
        self.sent_emails.append({
            "type": "password_reset",
            "email": email,
            "name": name,
            "reset_token": reset_token
        })
        logger.info(f"Mock: Password reset email sent to {email}")
        return True

    async def send_notification_email(
        self,
        email: str,
        name: str,
        subject: str,
        message: str,
        html_message: Optional[str] = None
    ) -> bool:
        """Mock implementation that logs the email instead of sending."""
        self.sent_emails.append({
            "type": "notification",
            "email": email,
            "name": name,
            "subject": subject,
            "message": message,
            "html_message": html_message
        })
        logger.info(f"Mock: Notification email sent to {email} with subject: {subject}")
        return True