import os
import json
import math
import numpy as np
from typing import List, Dict, Any, Optional
from ..core.config import settings

class VectorStore:
    """
    Persistent Vector Store for PolicyIQ chunks.
    Supports Google Gemini embeddings (`text-embedding-004`) with cosine similarity retrieval.
    Stores vector indices and metadata in JSON / NumPy format on disk.
    """

    def __init__(self, storage_dir: str = None):
        self.storage_dir = storage_dir or settings.vector_dir
        os.makedirs(self.storage_dir, exist_ok=True)
        self.index_file = os.path.join(self.storage_dir, "vectors.json")
        self.data: List[Dict[str, Any]] = []
        self._load()

    def _load(self):
        if os.path.exists(self.index_file):
            try:
                with open(self.index_file, "r", encoding="utf-8") as f:
                    self.data = json.load(f)
            except Exception as e:
                print(f"Error loading vector index: {e}")
                self.data = []
        else:
            self.data = []

    def _save(self):
        with open(self.index_file, "w", encoding="utf-8") as f:
            json.dump(self.data, f, ensure_ascii=False)

    def _get_embedding(self, text: str) -> List[float]:
        api_key = settings.gemini_api_key or os.environ.get("GEMINI_API_KEY", "")
        if api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=api_key)
                result = genai.embed_content(
                    model="models/text-embedding-004",
                    content=text,
                    task_type="retrieval_document"
                )
                if "embedding" in result:
                    return result["embedding"]
            except Exception as e:
                print(f"Gemini embedding error: {e}. Falling back to internal semantic vector.")

        # Fallback local semantic vector (hash + term frequency)
        return self._fallback_embedding(text)

    def _get_query_embedding(self, query: str) -> List[float]:
        api_key = settings.gemini_api_key or os.environ.get("GEMINI_API_KEY", "")
        if api_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=api_key)
                result = genai.embed_content(
                    model="models/text-embedding-004",
                    content=query,
                    task_type="retrieval_query"
                )
                if "embedding" in result:
                    return result["embedding"]
            except Exception as e:
                print(f"Gemini query embedding error: {e}. Falling back.")

        return self._fallback_embedding(query)

    def _fallback_embedding(self, text: str, dim: int = 128) -> List[float]:
        """High-dimension frequency and character n-gram hashing vector for zero-dependency operation."""
        vec = np.zeros(dim, dtype=np.float32)
        words = text.lower().split()
        for i, word in enumerate(words):
            h = hash(word) % dim
            weight = 1.0 / math.log(i + 2)
            vec[h] += weight

        # Char trigrams for subword robustness
        for i in range(len(text) - 2):
            trigram = text[i:i+3].lower()
            h = hash(trigram) % dim
            vec[h] += 0.5

        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec.tolist()

    def add_chunks(self, chunks: List[Dict[str, Any]]):
        for chunk in chunks:
            vector = self._get_embedding(chunk["content"])
            item = {
                "document_id": chunk["document_id"],
                "document_name": chunk["document_name"],
                "chunk_index": chunk["chunk_index"],
                "page_number": chunk["page_number"],
                "section_heading": chunk.get("section_heading", ""),
                "content": chunk["content"],
                "vector": vector
            }
            self.data.append(item)
        self._save()

    def delete_document(self, document_id: int):
        self.data = [item for item in self.data if item["document_id"] != document_id]
        self._save()

    def similarity_search(
        self,
        query: str,
        k: int = 5,
        filter_document_ids: Optional[List[int]] = None
    ) -> List[Dict[str, Any]]:
        if not self.data:
            return []

        query_vec = np.array(self._get_query_embedding(query), dtype=np.float32)
        q_norm = np.linalg.norm(query_vec)
        if q_norm == 0:
            return []

        candidates = self.data
        if filter_document_ids:
            candidates = [c for c in candidates if c["document_id"] in filter_document_ids]

        if not candidates:
            return []

        results = []
        for item in candidates:
            item_vec = np.array(item["vector"], dtype=np.float32)
            denom = q_norm * np.linalg.norm(item_vec)
            sim = float(np.dot(query_vec, item_vec) / denom) if denom > 0 else 0.0

            # Boost if exact keyword terms appear in chunk
            query_terms = [w.lower() for w in query.split() if len(w) > 3]
            content_lower = item["content"].lower()
            matched_terms = sum(1 for term in query_terms if term in content_lower)
            if query_terms:
                lexical_boost = (matched_terms / len(query_terms)) * 0.2
                sim += lexical_boost

            results.append({
                "document_id": item["document_id"],
                "document_name": item["document_name"],
                "chunk_index": item["chunk_index"],
                "page_number": item["page_number"],
                "section_heading": item["section_heading"],
                "content": item["content"],
                "score": round(sim, 4)
            })

        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:k]

vector_store = VectorStore()
