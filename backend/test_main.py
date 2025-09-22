"""
Simple FastAPI Test Server

Basic FastAPI application to test backend startup without complex imports.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="TaxoMind AI Test Server",
    description="Test server for TaxoMind AI backend",
    version="1.0.0"
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "success": True,
        "message": "TaxoMind AI backend is running",
        "version": "1.0.0"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "success": True,
        "status": "healthy",
        "timestamp": "2024-01-01T00:00:00Z"
    }

# Basic auth endpoint for testing
@app.post("/auth/register")
async def register():
    """Test registration endpoint."""
    return {
        "success": True,
        "message": "Registration endpoint working",
        "user": {
            "id": "test-user-id",
            "email": "test@example.com",
            "username": "testuser"
        }
    }

@app.post("/auth/login")
async def login():
    """Test login endpoint."""
    return {
        "success": True,
        "message": "Login endpoint working",
        "access_token": "test-access-token",
        "user": {
            "id": "test-user-id",
            "email": "test@example.com",
            "username": "testuser"
        }
    }

# Basic conversation endpoints for testing
@app.get("/conversations")
async def get_conversations():
    """Test conversations endpoint."""
    return {
        "success": True,
        "data": []
    }

@app.post("/conversations")
async def create_conversation():
    """Test create conversation endpoint."""
    return {
        "success": True,
        "data": {
            "id": "test-conversation-id",
            "title": "Test Conversation",
            "model_provider": "openai",
            "model_name": "gpt-3.5-turbo",
            "status": "active"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)