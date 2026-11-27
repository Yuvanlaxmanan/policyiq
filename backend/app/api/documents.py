import os
import hashlib
import json
from typing import List, Optional
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Query
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..core.config import settings
from ..database import get_db
from ..models import Document, DocumentChunk
from ..services.parser import DocumentParser
from ..services.chunker import DocumentChunker
from ..services.vector_store import vector_store

router = APIRouter(prefix="/api/documents", tags=["documents"])

@router.post("/upload")
async def upload_documents(
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db)
):
    saved_docs = []
    chunker = DocumentChunker()

    os.makedirs(settings.upload_dir, exist_ok=True)

    for upload in files:
        filename = upload.filename
        ext = os.path.splitext(filename)[1].lower()
        if ext not in [".pdf", ".docx", ".txt"]:
            continue

        content = await upload.read()
        file_size = len(content)

        # Compute SHA-256 checksum for duplicate detection
        checksum = hashlib.sha256(content).hexdigest()
        existing_doc = db.query(Document).filter(Document.checksum == checksum).first()
        if existing_doc:
            saved_docs.append({
                "id": existing_doc.id,
                "filename": existing_doc.filename,
                "status": existing_doc.status,
                "is_duplicate": True,
                "message": "Document already uploaded and indexed."
            })
            continue

        # Save binary to disk
        safe_filename = f"{checksum[:12]}_{filename}"
        file_path = os.path.join(settings.upload_dir, safe_filename)
        with open(file_path, "wb") as f:
            f.write(content)

        # Determine file type
        f_type = "pdf" if ext == ".pdf" else ("docx" if ext == ".docx" else "txt")

        # Create Document record
        doc = Document(
            filename=filename,
            file_path=file_path,
            file_type=f_type,
            size=file_size,
            checksum=checksum,
            status="processing"
        )
        db.add(doc)
        db.commit()
        db.refresh(doc)

        try:
            # 1. Parse pages
            pages = DocumentParser.parse_file(file_path, filename)
            doc.page_count = len(pages)

            # 2. Chunk pages
            chunks = chunker.chunk_document(
                document_id=doc.id,
                document_name=doc.filename,
                pages=pages
            )
            doc.chunk_count = len(chunks)

            # 3. Save chunks in DB
            for c in chunks:
                chunk_rec = DocumentChunk(
                    document_id=doc.id,
                    chunk_index=c["chunk_index"],
                    page_number=c["page_number"],
                    section_heading=c["section_heading"],
                    content=c["content"]
                )
                db.add(chunk_rec)

            # 4. Add to Vector Store
            vector_store.add_chunks(chunks)

            doc.status = "indexed"
            db.commit()
            db.refresh(doc)

            saved_docs.append({
                "id": doc.id,
                "filename": doc.filename,
                "page_count": doc.page_count,
                "chunk_count": doc.chunk_count,
                "status": doc.status,
                "is_duplicate": False
            })
        except Exception as e:
            doc.status = "error"
            doc.error_message = str(e)
            db.commit()
            saved_docs.append({
                "id": doc.id,
                "filename": doc.filename,
                "status": "error",
                "error": str(e),
                "is_duplicate": False
            })

    return JSONResponse(content={"documents": saved_docs})

@router.get("/")
def list_documents(
    q: Optional[str] = Query(None, description="Search by document name"),
    status: Optional[str] = Query(None, description="Filter by status"),
    file_type: Optional[str] = Query(None, description="Filter by file type"),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    query = db.query(Document)
    if q:
        query = query.filter(Document.filename.ilike(f"%{q}%"))
    if status:
        query = query.filter(Document.status == status)
    if file_type:
        query = query.filter(Document.file_type == file_type)

    total = query.count()
    docs = query.order_by(Document.upload_date.desc()).offset(skip).limit(limit).all()

    return {
        "total": total,
        "items": [d.to_dict() for d in docs]
    }

@router.get("/{document_id}")
def get_document(document_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    data = doc.to_dict()
    data["chunks"] = [c.to_dict() for c in doc.chunks]
    return data

@router.get("/{document_id}/content")
def get_document_content(document_id: int, db: Session = Depends(get_db)):
    """Returns page-by-page content for the interactive document viewer."""
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    if not os.path.exists(doc.file_path):
        raise HTTPException(status_code=404, detail="Source file not found on disk")

    try:
        pages = DocumentParser.parse_file(doc.file_path, doc.filename)
        return {
            "document_id": doc.id,
            "filename": doc.filename,
            "page_count": len(pages),
            "pages": pages
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read document: {str(e)}")

@router.delete("/{document_id}")
def delete_document(document_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # 1. Remove vector chunks
    vector_store.delete_document(document_id)

    # 2. Remove physical file
    try:
        if os.path.exists(doc.file_path):
            os.remove(doc.file_path)
    except OSError:
        pass

    # 3. Delete from DB (cascades to chunks)
    db.delete(doc)
    db.commit()
    return {"detail": "Document and associated embeddings deleted successfully"}

@router.post("/{document_id}/reprocess")
def reprocess_document(document_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    if not os.path.exists(doc.file_path):
        raise HTTPException(status_code=400, detail="Document file does not exist on disk")

    # Clear existing vectors and chunks
    vector_store.delete_document(document_id)
    db.query(DocumentChunk).filter(DocumentChunk.document_id == document_id).delete()

    doc.status = "processing"
    db.commit()

    try:
        pages = DocumentParser.parse_file(doc.file_path, doc.filename)
        doc.page_count = len(pages)
        chunker = DocumentChunker()
        chunks = chunker.chunk_document(doc.id, doc.filename, pages)
        doc.chunk_count = len(chunks)

        for c in chunks:
            db.add(DocumentChunk(
                document_id=doc.id,
                chunk_index=c["chunk_index"],
                page_number=c["page_number"],
                section_heading=c["section_heading"],
                content=c["content"]
            ))

        vector_store.add_chunks(chunks)
        doc.status = "indexed"
        doc.error_message = None
        db.commit()
        return {"detail": "Document successfully reprocessed and re-indexed"}
    except Exception as e:
        doc.status = "error"
        doc.error_message = str(e)
        db.commit()
        raise HTTPException(status_code=500, detail=str(e))
