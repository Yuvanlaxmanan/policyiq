import json
from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from ..core.config import settings
from ..database import get_db
from ..models import Conversation, Message, Document
from ..services.vector_store import vector_store
from ..services.llm import llm_service

router = APIRouter(prefix="/api/chat", tags=["chat"])

class QueryRequest(BaseModel):
    question: str
    conversation_id: Optional[int] = None
    document_ids: Optional[List[int]] = None

class CreateConversationRequest(BaseModel):
    title: Optional[str] = "New Policy Inquiry"
    selected_documents: Optional[List[int]] = None

@router.post("/query")
def submit_query(req: QueryRequest, db: Session = Depends(get_db)):
    if not req.question or not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    # 1. Resolve or create conversation
    conv = None
    if req.conversation_id:
        conv = db.query(Conversation).filter(Conversation.id == req.conversation_id).first()

    if not conv:
        # Create descriptive title from first 6-8 words of question
        title_words = req.question.strip().split()[:7]
        title = " ".join(title_words)
        if len(title) > 60:
            title = title[:57] + "..."

        conv = Conversation(
            title=title or "Policy Inquiry",
            selected_documents=json.dumps(req.document_ids) if req.document_ids else None
        )
        db.add(conv)
        db.commit()
        db.refresh(conv)

    # 2. Gather conversation history for context
    history_records = db.query(Message).filter(Message.conversation_id == conv.id).order_by(Message.timestamp.asc()).all()
    history = [{"role": m.role, "content": m.content} for m in history_records]

    # 3. Determine document filters
    doc_filter = req.document_ids
    if not doc_filter and conv.selected_documents:
        try:
            doc_filter = json.loads(conv.selected_documents)
        except Exception:
            doc_filter = None

    # 4. Perform vector similarity search
    retrieved_chunks = vector_store.similarity_search(
        query=req.question,
        k=settings.retrieval_count,
        filter_document_ids=doc_filter
    )

    # 5. Synthesize grounded answer via LLM
    result = llm_service.answer_question(
        query=req.question,
        retrieved_chunks=retrieved_chunks,
        conversation_history=history
    )

    # 6. Save User Message
    user_msg = Message(
        conversation_id=conv.id,
        role="user",
        content=req.question
    )
    db.add(user_msg)

    # 7. Save Assistant Message with structured citations
    assistant_msg = Message(
        conversation_id=conv.id,
        role="assistant",
        content=result["answer"],
        citations=json.dumps(result["citations"], ensure_ascii=False)
    )
    db.add(assistant_msg)
    db.commit()

    return {
        "conversation_id": conv.id,
        "conversation_title": conv.title,
        "answer": result["answer"],
        "citations": result["citations"],
        "contradiction_detected": result.get("contradiction_detected", False)
    }

@router.get("/conversations")
def list_conversations(db: Session = Depends(get_db)):
    convs = db.query(Conversation).order_by(Conversation.updated_at.desc()).all()
    return [c.to_dict() for c in convs]

@router.post("/conversations")
def create_conversation(req: CreateConversationRequest, db: Session = Depends(get_db)):
    conv = Conversation(
        title=req.title or "New Policy Inquiry",
        selected_documents=json.dumps(req.selected_documents) if req.selected_documents else None
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return conv.to_dict()

@router.get("/conversations/{conversation_id}")
def get_conversation(conversation_id: int, db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    data = conv.to_dict()
    data["messages"] = [m.to_dict() for m in conv.messages]
    return data

@router.delete("/conversations/{conversation_id}")
def delete_conversation(conversation_id: int, db: Session = Depends(get_db)):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conv)
    db.commit()
    return {"detail": "Conversation deleted successfully"}
