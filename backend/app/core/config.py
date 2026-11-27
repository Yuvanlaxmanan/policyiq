import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    # Directory where uploaded files are stored
    upload_dir: str = Field(default=os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "uploads")))

    # Gemini API key (must be set in environment or .env)
    gemini_api_key: str = Field(default="", env="GEMINI_API_KEY")
    gemini_model: str = Field(default="gemini-2.5-flash", env="GEMINI_MODEL")

    # Chunking parameters (can be overridden via env vars)
    chunk_size: int = Field(default=1000, env="CHUNK_SIZE")
    chunk_overlap: int = Field(default=150, env="CHUNK_OVERLAP")
    retrieval_count: int = Field(default=5, env="RETRIEVAL_COUNT")

    # Vector store path
    vector_dir: str = Field(default=os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "vectors")))

    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(__file__), "..", "..", ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
