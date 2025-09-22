"""
API Dependencies.

This module contains FastAPI dependency injection functions.
Dependencies provide instances of use cases and services to controllers.
"""

from typing import AsyncGenerator
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from ....core.application.use_cases.user import RegisterUserUseCase
from ....core.domain.services.user_service import UserService
from ....infrastructure.database.repositories.user_repository_impl import UserRepositoryImpl
from ....infrastructure.services.password_hasher_impl import BCryptPasswordHasher
from ....infrastructure.services.email_service_impl import MockEmailService
from ....infrastructure.database.connection import get_async_session


# Infrastructure Dependencies
async def get_database_session() -> AsyncGenerator[AsyncSession, None]:
    """Get database session dependency."""
    async with get_async_session() as session:
        yield session


def get_password_hasher() -> BCryptPasswordHasher:
    """Get password hasher dependency."""
    return BCryptPasswordHasher()


def get_email_service() -> MockEmailService:
    """Get email service dependency."""
    return MockEmailService()


# Repository Dependencies
def get_user_repository(
    session: AsyncSession = Depends(get_database_session)
) -> UserRepositoryImpl:
    """Get user repository dependency."""
    return UserRepositoryImpl(session)


# Service Dependencies
def get_user_service(
    user_repository: UserRepositoryImpl = Depends(get_user_repository)
) -> UserService:
    """Get user service dependency."""
    return UserService(user_repository)


# Use Case Dependencies
def get_register_user_use_case(
    user_service: UserService = Depends(get_user_service),
    password_hasher: BCryptPasswordHasher = Depends(get_password_hasher),
    email_service: MockEmailService = Depends(get_email_service)
) -> RegisterUserUseCase:
    """Get register user use case dependency."""
    return RegisterUserUseCase(
        user_service=user_service,
        password_hasher=password_hasher,
        email_service=email_service
    )