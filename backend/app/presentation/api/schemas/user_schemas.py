"""
User API Schemas.

This module contains Pydantic schemas for user-related API endpoints.
Schemas define the structure of request/response data for the presentation layer.
"""

from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, Field, EmailStr


class UserRegistrationRequest(BaseModel):
    """Schema for user registration request."""
    
    email: EmailStr = Field(..., description="User's email address")
    name: str = Field(..., min_length=2, max_length=100, description="User's full name")
    password: str = Field(..., min_length=8, max_length=72, description="User's password")

    class Config:
        schema_extra = {
            "example": {
                "email": "john.doe@example.com",
                "name": "John Doe",
                "password": "securepassword123"
            }
        }


class UserRegistrationResponse(BaseModel):
    """Schema for user registration response."""
    
    user_id: UUID = Field(..., description="Unique identifier of the created user")
    email: str = Field(..., description="User's email address")
    name: str = Field(..., description="User's full name")
    is_verified: bool = Field(..., description="Whether the user's email is verified")
    created_at: datetime = Field(..., description="User creation timestamp")

    class Config:
        schema_extra = {
            "example": {
                "user_id": "123e4567-e89b-12d3-a456-426614174000",
                "email": "john.doe@example.com",
                "name": "John Doe",
                "is_verified": False,
                "created_at": "2024-01-15T10:30:00Z"
            }
        }


class UserLoginRequest(BaseModel):
    """Schema for user login request."""
    
    email: EmailStr = Field(..., description="User's email address")
    password: str = Field(..., description="User's password")

    class Config:
        schema_extra = {
            "example": {
                "email": "john.doe@example.com",
                "password": "securepassword123"
            }
        }


class UserLoginResponse(BaseModel):
    """Schema for user login response."""
    
    access_token: str = Field(..., description="JWT access token")
    token_type: str = Field(default="bearer", description="Token type")
    expires_in: int = Field(..., description="Token expiration time in seconds")
    user: "UserProfileResponse" = Field(..., description="User profile information")

    class Config:
        schema_extra = {
            "example": {
                "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                "token_type": "bearer",
                "expires_in": 3600,
                "user": {
                    "user_id": "123e4567-e89b-12d3-a456-426614174000",
                    "email": "john.doe@example.com",
                    "name": "John Doe",
                    "is_verified": True,
                    "is_active": True,
                    "created_at": "2024-01-15T10:30:00Z"
                }
            }
        }


class UserProfileResponse(BaseModel):
    """Schema for user profile response."""
    
    user_id: UUID = Field(..., description="Unique identifier of the user")
    email: str = Field(..., description="User's email address")
    name: str = Field(..., description="User's full name")
    is_verified: bool = Field(..., description="Whether the user's email is verified")
    is_active: bool = Field(..., description="Whether the user account is active")
    created_at: datetime = Field(..., description="User creation timestamp")
    last_login_at: Optional[datetime] = Field(None, description="Last login timestamp")

    class Config:
        schema_extra = {
            "example": {
                "user_id": "123e4567-e89b-12d3-a456-426614174000",
                "email": "john.doe@example.com",
                "name": "John Doe",
                "is_verified": True,
                "is_active": True,
                "created_at": "2024-01-15T10:30:00Z",
                "last_login_at": "2024-01-15T15:45:00Z"
            }
        }


class UserProfileUpdateRequest(BaseModel):
    """Schema for user profile update request."""
    
    name: Optional[str] = Field(None, min_length=2, max_length=100, description="User's full name")
    email: Optional[EmailStr] = Field(None, description="User's email address")

    class Config:
        schema_extra = {
            "example": {
                "name": "John Smith",
                "email": "john.smith@example.com"
            }
        }


class PasswordChangeRequest(BaseModel):
    """Schema for password change request."""
    
    current_password: str = Field(..., description="Current password")
    new_password: str = Field(..., min_length=8, max_length=72, description="New password")

    class Config:
        schema_extra = {
            "example": {
                "current_password": "oldpassword123",
                "new_password": "newsecurepassword456"
            }
        }


class EmailVerificationRequest(BaseModel):
    """Schema for email verification request."""
    
    token: str = Field(..., description="Email verification token")

    class Config:
        schema_extra = {
            "example": {
                "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            }
        }


class ApiResponse(BaseModel):
    """Generic API response schema."""
    
    success: bool = Field(..., description="Whether the operation was successful")
    message: str = Field(..., description="Response message")
    data: Optional[dict] = Field(None, description="Response data")

    class Config:
        schema_extra = {
            "example": {
                "success": True,
                "message": "Operation completed successfully",
                "data": {}
            }
        }


class ErrorResponse(BaseModel):
    """Schema for error responses."""
    
    success: bool = Field(default=False, description="Whether the operation was successful")
    error: str = Field(..., description="Error type")
    message: str = Field(..., description="Error message")
    details: Optional[dict] = Field(None, description="Additional error details")

    class Config:
        schema_extra = {
            "example": {
                "success": False,
                "error": "ValidationError",
                "message": "Invalid input data",
                "details": {
                    "field": "email",
                    "issue": "Invalid email format"
                }
            }
        }