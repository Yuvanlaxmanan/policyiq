from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..database import get_db
from ..models import Document, DocumentChunk, Conversation, Message

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_docs = db.query(Document).count()
    indexed_docs = db.query(Document).filter(Document.status == "indexed").count()
    processing_docs = db.query(Document).filter(Document.status == "processing").count()
    error_docs = db.query(Document).filter(Document.status == "error").count()

    total_pages = db.query(func.coalesce(func.sum(Document.page_count), 0)).scalar()
    total_chunks = db.query(DocumentChunk).count()
    total_questions = db.query(Message).filter(Message.role == "user").count()
    total_conversations = db.query(Conversation).count()

    recent_documents = db.query(Document).order_by(Document.upload_date.desc()).limit(5).all()
    recent_conversations = db.query(Conversation).order_by(Conversation.updated_at.desc()).limit(5).all()

    return {
        "metrics": {
            "total_documents": total_docs,
            "indexed_documents": indexed_docs,
            "processing_documents": processing_docs,
            "error_documents": error_docs,
            "total_pages": total_pages,
            "total_chunks": total_chunks,
            "total_questions": total_questions,
            "total_conversations": total_conversations,
        },
        "recent_documents": [d.to_dict() for d in recent_documents],
        "recent_conversations": [c.to_dict() for c in recent_conversations]
    }
