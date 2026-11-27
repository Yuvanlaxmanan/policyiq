from typing import List, Dict, Any
from ..core.config import settings

class DocumentChunker:
    """
    Page-preserving semantic chunker.
    Splits text within each page so chunks never cross or lose page numbers.
    """

    def __init__(self, chunk_size: int = None, chunk_overlap: int = None):
        self.chunk_size = chunk_size or settings.chunk_size
        self.chunk_overlap = chunk_overlap or settings.chunk_overlap

    def chunk_document(self, document_id: int, document_name: str, pages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        all_chunks = []
        global_chunk_index = 0

        for page in pages:
            page_num = page["page_number"]
            page_text = page["text"]
            section_heading = page.get("section_heading", "")

            page_chunks = self._split_page_text(page_text)
            for chunk_text in page_chunks:
                if not chunk_text.strip():
                    continue

                all_chunks.append({
                    "document_id": document_id,
                    "document_name": document_name,
                    "chunk_index": global_chunk_index,
                    "page_number": page_num,
                    "section_heading": section_heading,
                    "content": chunk_text.strip()
                })
                global_chunk_index += 1

        return all_chunks

    def _split_page_text(self, text: str) -> List[str]:
        if len(text) <= self.chunk_size:
            return [text]

        # Break text by paragraphs
        paragraphs = text.split("\n\n")
        chunks = []
        current_chunk = []
        current_length = 0

        for para in paragraphs:
            para = para.strip()
            if not para:
                continue

            # If a single paragraph is larger than chunk_size, split by sentences
            if len(para) > self.chunk_size:
                sentences = self._split_sentences(para)
                for sentence in sentences:
                    if current_length + len(sentence) > self.chunk_size and current_chunk:
                        chunk_str = " ".join(current_chunk)
                        chunks.append(chunk_str)
                        # Overlap: keep the tail of current_chunk
                        overlap_chunk = self._get_overlap_tokens(current_chunk)
                        current_chunk = overlap_chunk + [sentence]
                        current_length = sum(len(s) for s in current_chunk) + len(current_chunk)
                    else:
                        current_chunk.append(sentence)
                        current_length += len(sentence) + 1
            else:
                if current_length + len(para) > self.chunk_size and current_chunk:
                    chunk_str = "\n\n".join(current_chunk)
                    chunks.append(chunk_str)
                    overlap_chunk = self._get_overlap_tokens(current_chunk)
                    current_chunk = overlap_chunk + [para]
                    current_length = sum(len(s) for s in current_chunk) + len(current_chunk)
                else:
                    current_chunk.append(para)
                    current_length += len(para) + 2

        if current_chunk:
            chunks.append("\n\n".join(current_chunk))

        return chunks

    def _split_sentences(self, text: str) -> List[str]:
        import re
        sentences = re.split(r'(?<=[.!?]) +', text)
        return [s.strip() for s in sentences if s.strip()]

    def _get_overlap_tokens(self, parts: List[str]) -> List[str]:
        overlap_parts = []
        accumulated = 0
        for item in reversed(parts):
            if accumulated + len(item) <= self.chunk_overlap or not overlap_parts:
                overlap_parts.insert(0, item)
                accumulated += len(item)
            else:
                break
        return overlap_parts
