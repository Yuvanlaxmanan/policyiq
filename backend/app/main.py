import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api import documents, chat, dashboard
from .database.init_db import init_db

# Initialize database tables on startup
init_db()

app = FastAPI(
    title="PolicyIQ API",
    description="AI-Powered Policy Document Intelligence System with Grounded RAG",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(documents.router)
app.include_router(chat.router)
app.include_router(dashboard.router)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "PolicyIQ API",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    uvicorn.run("policyiq.backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
