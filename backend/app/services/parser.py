import os
import re
from typing import List, Dict, Any
from pdfminer.high_level import extract_pages
from pdfminer.layout import LTTextContainer
from docx import Document as DocxDocument

class DocumentParser:
    """
    Page-aware document parser supporting PDF, DOCX, and TXT files.
    Always preserves 1-based page numbers and metadata.
    """

    @staticmethod
    def parse_file(file_path: str, filename: str) -> List[Dict[str, Any]]:
        ext = os.path.splitext(filename)[1].lower()
        if ext == ".pdf":
            return DocumentParser.parse_pdf(file_path)
        elif ext == ".docx":
            return DocumentParser.parse_docx(file_path)
        elif ext == ".txt":
            return DocumentParser.parse_txt(file_path)
        else:
            raise ValueError(f"Unsupported file format: {ext}")

    @staticmethod
    def parse_pdf(file_path: str) -> List[Dict[str, Any]]:
        pages_data = []
        try:
            page_num = 1
            for page_layout in extract_pages(file_path):
                page_text_blocks = []
                for element in page_layout:
                    if isinstance(element, LTTextContainer):
                        text = element.get_text()
                        if text and text.strip():
                            page_text_blocks.append(text.strip())
                full_page_text = "\n\n".join(page_text_blocks)
                full_page_text = DocumentParser._clean_text(full_page_text)
                if full_page_text:
                    pages_data.append({
                        "page_number": page_num,
                        "text": full_page_text,
                        "section_heading": DocumentParser._extract_heading(full_page_text)
                    })
                page_num += 1
        except Exception as e:
            # Fallback reading
            print(f"Error parsing PDF with pdfminer layout: {e}")
            from pdfminer.high_level import extract_text
            raw_text = extract_text(file_path)
            clean_text = DocumentParser._clean_text(raw_text)
            pages_data.append({
                "page_number": 1,
                "text": clean_text,
                "section_heading": DocumentParser._extract_heading(clean_text)
            })

        if not pages_data:
            pages_data.append({"page_number": 1, "text": "Empty document.", "section_heading": ""})

        return pages_data

    @staticmethod
    def parse_docx(file_path: str) -> List[Dict[str, Any]]:
        doc = DocxDocument(file_path)
        pages_data = []
        current_page_text = []
        current_heading = ""
        page_num = 1
        chars_in_page = 0
        approx_page_size = 2500  # approx 400-500 words per page

        for para in doc.paragraphs:
            text = para.text.strip()
            if not text:
                continue

            # Detect headings
            if para.style.name.startswith("Heading"):
                current_heading = text

            current_page_text.append(text)
            chars_in_page += len(text)

            # Paginate by word count or explicit page breaks
            if chars_in_page >= approx_page_size:
                p_text = "\n\n".join(current_page_text)
                pages_data.append({
                    "page_number": page_num,
                    "text": DocumentParser._clean_text(p_text),
                    "section_heading": current_heading
                })
                current_page_text = []
                chars_in_page = 0
                page_num += 1

        if current_page_text:
            p_text = "\n\n".join(current_page_text)
            pages_data.append({
                "page_number": page_num,
                "text": DocumentParser._clean_text(p_text),
                "section_heading": current_heading
            })

        if not pages_data:
            pages_data.append({"page_number": 1, "text": "Empty document.", "section_heading": ""})

        return pages_data

    @staticmethod
    def parse_txt(file_path: str) -> List[Dict[str, Any]]:
        pages_data = []
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            content = f.read()

        content = DocumentParser._clean_text(content)
        # Split into logical pages roughly 2500 chars
        approx_page_size = 2500
        paragraphs = content.split("\n\n")

        page_num = 1
        current_page = []
        curr_len = 0
        current_heading = ""

        for p in paragraphs:
            p = p.strip()
            if not p:
                continue
            if p.startswith("#") or (len(p) < 80 and p.isupper()):
                current_heading = p.lstrip("#").strip()

            current_page.append(p)
            curr_len += len(p)

            if curr_len >= approx_page_size:
                pages_data.append({
                    "page_number": page_num,
                    "text": "\n\n".join(current_page),
                    "section_heading": current_heading
                })
                current_page = []
                curr_len = 0
                page_num += 1

        if current_page:
            pages_data.append({
                "page_number": page_num,
                "text": "\n\n".join(current_page),
                "section_heading": current_heading
            })

        if not pages_data:
            pages_data.append({"page_number": 1, "text": "Empty document.", "section_heading": ""})

        return pages_data

    @staticmethod
    def _clean_text(text: str) -> str:
        # Normalize carriage returns and unicode spaces
        text = text.replace("\r\n", "\n").replace("\r", "\n")
        # Remove consecutive blank lines
        text = re.sub(r'\n{3,}', '\n\n', text)
        return text.strip()

    @staticmethod
    def _extract_heading(text: str) -> str:
        lines = [line.strip() for line in text.split("\n") if line.strip()]
        for line in lines[:3]:
            if line.startswith("#"):
                return line.lstrip("#").strip()
            if len(line) < 80 and (line.isupper() or line.istitle() or line.endswith(":")):
                return line
        return ""
