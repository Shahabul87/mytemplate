"""
User Database Model.

This module contains the SQLAlchemy model for User entity.
Database models are part of the infrastructure layer and map domain entities to database tables.
"""

from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.declarative import declarative_base
import uuid

from .....core.domain.entities.user import User as DomainUser
from .....core.domain.value_objects.email import Email

Base = declarative_base()


class UserModel(Base):
    """SQLAlchemy model for User entity."""

    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    password_hash = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    last_login_at = Column(DateTime, nullable=True)

    def to_domain(self) -> DomainUser:
        """
        Convert database model to domain entity.

        Returns:
            Domain User entity
        """
        return DomainUser(
            id=self.id,
            email=Email(self.email),
            name=self.name,
            password_hash=self.password_hash,
            is_active=self.is_active,
            is_verified=self.is_verified,
            created_at=self.created_at,
            updated_at=self.updated_at,
            last_login_at=self.last_login_at
        )

    @classmethod
    def from_domain(cls, user: DomainUser) -> "UserModel":
        """
        Create database model from domain entity.

        Args:
            user: Domain User entity

        Returns:
            UserModel instance
        """
        return cls(
            id=user.id,
            email=user.email.value,
            name=user.name,
            password_hash=user.password_hash,
            is_active=user.is_active,
            is_verified=user.is_verified,
            created_at=user.created_at,
            updated_at=user.updated_at,
            last_login_at=user.last_login_at
        )

    def update_from_domain(self, user: DomainUser) -> None:
        """
        Update database model from domain entity.

        Args:
            user: Domain User entity
        """
        self.email = user.email.value
        self.name = user.name
        self.password_hash = user.password_hash
        self.is_active = user.is_active
        self.is_verified = user.is_verified
        self.updated_at = user.updated_at
        self.last_login_at = user.last_login_at