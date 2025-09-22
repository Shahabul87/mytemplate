"""
User Controller.

This module contains FastAPI endpoints for user-related operations.
Controllers are part of the presentation layer and handle HTTP requests/responses.
"""

from typing import Dict, Any
from uuid import UUID
from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from ....core.application.use_cases.user import (
    RegisterUserUseCase,
    RegisterUserRequest,
    RegisterUserResponse
)
from ..schemas.user_schemas import (
    UserRegistrationRequest,
    UserRegistrationResponse,
    UserLoginRequest,
    UserLoginResponse,
    UserProfileResponse,
    UserProfileUpdateRequest,
    PasswordChangeRequest,
    EmailVerificationRequest,
    ApiResponse,
    ErrorResponse
)
from ..dependencies import get_register_user_use_case


router = APIRouter(prefix="/api/v1/users", tags=["users"])
security = HTTPBearer()


@router.post(
    "/register",
    response_model=UserRegistrationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
    description="Create a new user account with email and password",
    responses={
        201: {"description": "User registered successfully"},
        400: {"model": ErrorResponse, "description": "Invalid input data"},
        409: {"model": ErrorResponse, "description": "User already exists"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    }
)
async def register_user(
    request: UserRegistrationRequest,
    use_case: RegisterUserUseCase = Depends(get_register_user_use_case)
) -> UserRegistrationResponse:
    """
    Register a new user account.
    
    - **email**: User's email address (must be unique)
    - **name**: User's full name (2-100 characters)
    - **password**: User's password (8-72 characters)
    
    Returns the created user's information and sends a verification email.
    """
    try:
        # Convert API request to use case request
        use_case_request = RegisterUserRequest(
            email=request.email,
            name=request.name,
            password=request.password
        )
        
        # Execute use case
        response = await use_case.execute(use_case_request)
        
        # Convert use case response to API response
        return UserRegistrationResponse(
            user_id=response.user_id,
            email=response.email,
            name=response.name,
            is_verified=response.is_verified,
            created_at=response.created_at
        )
        
    except ValueError as e:
        if "already exists" in str(e):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={
                    "success": False,
                    "error": "ConflictError",
                    "message": str(e)
                }
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "success": False,
                    "error": "ValidationError",
                    "message": str(e)
                }
            )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={
                "success": False,
                "error": "InternalServerError",
                "message": "An internal error occurred while processing your request"
            }
        )


@router.post(
    "/login",
    response_model=UserLoginResponse,
    summary="User login",
    description="Authenticate user and return access token",
    responses={
        200: {"description": "Login successful"},
        401: {"model": ErrorResponse, "description": "Invalid credentials"},
        403: {"model": ErrorResponse, "description": "Account not verified or inactive"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    }
)
async def login_user(request: UserLoginRequest) -> UserLoginResponse:
    """
    Authenticate user with email and password.
    
    - **email**: User's email address
    - **password**: User's password
    
    Returns JWT access token and user profile information.
    """
    # TODO: Implement login use case
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail={
            "success": False,
            "error": "NotImplemented",
            "message": "Login endpoint not yet implemented"
        }
    )


@router.get(
    "/profile",
    response_model=UserProfileResponse,
    summary="Get user profile",
    description="Get the current user's profile information",
    responses={
        200: {"description": "Profile retrieved successfully"},
        401: {"model": ErrorResponse, "description": "Authentication required"},
        404: {"model": ErrorResponse, "description": "User not found"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    }
)
async def get_user_profile(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> UserProfileResponse:
    """
    Get the current user's profile information.
    
    Requires authentication via Bearer token.
    """
    # TODO: Implement get profile use case
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail={
            "success": False,
            "error": "NotImplemented",
            "message": "Get profile endpoint not yet implemented"
        }
    )


@router.put(
    "/profile",
    response_model=UserProfileResponse,
    summary="Update user profile",
    description="Update the current user's profile information",
    responses={
        200: {"description": "Profile updated successfully"},
        400: {"model": ErrorResponse, "description": "Invalid input data"},
        401: {"model": ErrorResponse, "description": "Authentication required"},
        404: {"model": ErrorResponse, "description": "User not found"},
        409: {"model": ErrorResponse, "description": "Email already in use"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    }
)
async def update_user_profile(
    request: UserProfileUpdateRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> UserProfileResponse:
    """
    Update the current user's profile information.
    
    - **name**: New user name (optional)
    - **email**: New email address (optional)
    
    Requires authentication via Bearer token.
    """
    # TODO: Implement update profile use case
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail={
            "success": False,
            "error": "NotImplemented",
            "message": "Update profile endpoint not yet implemented"
        }
    )


@router.post(
    "/change-password",
    response_model=ApiResponse,
    summary="Change password",
    description="Change the current user's password",
    responses={
        200: {"description": "Password changed successfully"},
        400: {"model": ErrorResponse, "description": "Invalid current password"},
        401: {"model": ErrorResponse, "description": "Authentication required"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    }
)
async def change_password(
    request: PasswordChangeRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> ApiResponse:
    """
    Change the current user's password.
    
    - **current_password**: Current password for verification
    - **new_password**: New password (8-72 characters)
    
    Requires authentication via Bearer token.
    """
    # TODO: Implement change password use case
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail={
            "success": False,
            "error": "NotImplemented",
            "message": "Change password endpoint not yet implemented"
        }
    )


@router.post(
    "/verify-email",
    response_model=ApiResponse,
    summary="Verify email address",
    description="Verify user's email address using verification token",
    responses={
        200: {"description": "Email verified successfully"},
        400: {"model": ErrorResponse, "description": "Invalid or expired token"},
        404: {"model": ErrorResponse, "description": "User not found"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    }
)
async def verify_email(request: EmailVerificationRequest) -> ApiResponse:
    """
    Verify user's email address using verification token.
    
    - **token**: Email verification token received via email
    
    Once verified, the user can access AI features.
    """
    # TODO: Implement email verification use case
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail={
            "success": False,
            "error": "NotImplemented",
            "message": "Email verification endpoint not yet implemented"
        }
    )


@router.post(
    "/resend-verification",
    response_model=ApiResponse,
    summary="Resend verification email",
    description="Resend email verification to the current user",
    responses={
        200: {"description": "Verification email sent successfully"},
        401: {"model": ErrorResponse, "description": "Authentication required"},
        400: {"model": ErrorResponse, "description": "Email already verified"},
        500: {"model": ErrorResponse, "description": "Internal server error"}
    }
)
async def resend_verification_email(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> ApiResponse:
    """
    Resend verification email to the current user.
    
    Only works if the user's email is not already verified.
    Requires authentication via Bearer token.
    """
    # TODO: Implement resend verification use case
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail={
            "success": False,
            "error": "NotImplemented",
            "message": "Resend verification endpoint not yet implemented"
        }
    )