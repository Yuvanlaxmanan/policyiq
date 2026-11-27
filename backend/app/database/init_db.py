from . import engine, Base
from ..models import Document, DocumentChunk, Conversation, Message

def init_db():
    print("Creating SQLite database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")

if __name__ == "__main__":
    init_db()
