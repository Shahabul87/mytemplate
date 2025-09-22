"""
Email value object.

This module contains the Email value object which represents a validated email address
in our domain. Value objects are immutable and encapsulate validation logic.
"""
import re
from typing import Union


class Email:
    """
    Email value object representing a validated email address.

    This value object ensures that email addresses are always valid and normalized.
    It's immutable and contains domain-specific validation rules.
    """

    # RFC 5322 compliant email regex (simplified for practical use)
    EMAIL_PATTERN = re.compile(
        r"^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$"
    )

    def __init__(self, email: str) -> None:
        """
        Initialize an Email value object.

        Args:
            email: The email address string

        Raises:
            ValueError: If email is invalid
        """
        self._value = self._validate_and_normalize(email)

    @property
    def value(self) -> str:
        """Get the email address value."""
        return self._value

    @property
    def local_part(self) -> str:
        """Get the local part of the email (before @)."""
        return self._value.split("@")[0]

    @property
    def domain(self) -> str:
        """Get the domain part of the email (after @)."""
        return self._value.split("@")[1]

    def is_gmail(self) -> bool:
        """Check if this is a Gmail address."""
        return self.domain.lower() in ["gmail.com", "googlemail.com"]

    def is_corporate_domain(self) -> bool:
        """
        Check if this appears to be a corporate email domain.

        Returns:
            True if likely corporate, False for common free providers
        """
        free_providers = {
            "gmail.com", "googlemail.com", "yahoo.com", "hotmail.com",
            "outlook.com", "live.com", "msn.com", "aol.com", "icloud.com",
            "protonmail.com", "tutanota.com", "yandex.com", "mail.ru"
        }
        return self.domain.lower() not in free_providers

    def get_display_name(self) -> str:
        """
        Get a display-friendly version of the email.

        For privacy, shows only first few characters of local part.
        """
        local = self.local_part
        if len(local) <= 3:
            masked_local = local[0] + "*" * (len(local) - 1)
        else:
            masked_local = local[:2] + "*" * (len(local) - 3) + local[-1]

        return f"{masked_local}@{self.domain}"

    def _validate_and_normalize(self, email: str) -> str:
        """
        Validate and normalize the email address.

        Args:
            email: Raw email string

        Returns:
            Normalized email address

        Raises:
            ValueError: If email is invalid
        """
        if not email:
            raise ValueError("Email cannot be empty")

        # Normalize: strip whitespace and convert to lowercase
        normalized = email.strip().lower()

        # Length check
        if len(normalized) > 254:  # RFC 5321 limit
            raise ValueError("Email address is too long")

        if len(normalized) < 5:  # Minimum realistic email length
            raise ValueError("Email address is too short")

        # Pattern validation
        if not self.EMAIL_PATTERN.match(normalized):
            raise ValueError("Invalid email format")

        # Additional domain validation
        local_part, domain = normalized.split("@", 1)

        # Local part validation
        if len(local_part) > 64:  # RFC 5321 limit
            raise ValueError("Email local part is too long")

        if not local_part:
            raise ValueError("Email local part cannot be empty")

        # Domain validation
        if len(domain) > 253:  # RFC 1035 limit
            raise ValueError("Email domain is too long")

        if not domain or ".." in domain or domain.startswith(".") or domain.endswith("."):
            raise ValueError("Invalid email domain format")

        # Check for valid domain parts
        domain_parts = domain.split(".")
        if len(domain_parts) < 2:
            raise ValueError("Email domain must have at least one dot")

        for part in domain_parts:
            if not part or len(part) > 63:
                raise ValueError("Invalid email domain part")

        return normalized

    def __str__(self) -> str:
        """String representation of the email."""
        return self._value

    def __repr__(self) -> str:
        """Detailed string representation."""
        return f"Email('{self._value}')"

    def __eq__(self, other: object) -> bool:
        """Check equality with another Email or string."""
        if isinstance(other, Email):
            return self._value == other._value
        elif isinstance(other, str):
            try:
                other_email = Email(other)
                return self._value == other_email._value
            except ValueError:
                return False
        return NotImplemented

    def __hash__(self) -> int:
        """Hash based on email value."""
        return hash(self._value)

    def __lt__(self, other: Union["Email", str]) -> bool:
        """Less than comparison for sorting."""
        if isinstance(other, Email):
            return self._value < other._value
        elif isinstance(other, str):
            return self._value < other.lower().strip()
        return NotImplemented

    def __le__(self, other: Union["Email", str]) -> bool:
        """Less than or equal comparison."""
        return self == other or self < other

    def __gt__(self, other: Union["Email", str]) -> bool:
        """Greater than comparison."""
        if isinstance(other, Email):
            return self._value > other._value
        elif isinstance(other, str):
            return self._value > other.lower().strip()
        return NotImplemented

    def __ge__(self, other: Union["Email", str]) -> bool:
        """Greater than or equal comparison."""
        return self == other or self > other