import React, { useState, useEffect } from 'react';
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  Search,
  BookOpen,
  Layers,
  ArrowLeft,
  ExternalLink,
  Highlighter
} from 'lucide-react';
import { DocumentItem, DocumentContentResponse, DocumentPage } from '../types';
import { getDocuments, getDocumentContent } from '../api/client';

interface DocumentViewerViewProps {
  documentId: number | null;
  targetPage?: number | null;
  onSelectDocument: (id: number) => void;
  onBackToChat: () => void;
}

export const DocumentViewerView: React.FC<DocumentViewerViewProps> = ({
  documentId,
  targetPage,
  onSelectDocument,
  onBackToChat,
}) => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [currentDocContent, setCurrentDocContent] = useState<DocumentContentResponse | null>(null);
  const [currentPageNum, setCurrentPageNum] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchInPage, setSearchInPage] = useState<string>('');

  // Load available documents
  useEffect(() => {
    getDocuments().then((res) => {
      setDocuments(res.items);
      if (!documentId && res.items.length > 0) {
        onSelectDocument(res.items[0].id);
      }
    });
  }, []);

  // Load content whenever documentId changes
  useEffect(() => {
    if (documentId) {
      setLoading(true);
      getDocumentContent(documentId)
        .then((data) => {
          setCurrentDocContent(data);
          if (targetPage && targetPage <= data.page_count) {
            setCurrentPageNum(targetPage);
          } else {
            setCurrentPageNum(1);
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [documentId, targetPage]);

  const currentPage: DocumentPage | undefined = currentDocContent?.pages.find(
    (p) => p.page_number === currentPageNum
  );

  const totalPages = currentDocContent?.page_count || 1;

  const handlePrevPage = () => {
    if (currentPageNum > 1) setCurrentPageNum((p) => p - 1);
  };

  const handleNextPage = () => {
    if (currentPageNum < totalPages) setCurrentPageNum((p) => p + 1);
  };

  // Text highlighting function
  const renderHighlightedText = (text: string, query: string) => {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-brand-lime text-black font-bold px-1 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
      {/* Top Controls Toolbar */}
      <div className="border-b border-light-border dark:border-dark-border px-6 py-3 bg-light-surface dark:bg-dark-surface flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-border dark:border-dark-border bg-light-elevated dark:bg-dark-elevated text-xs font-mono hover:border-brand-lime transition-colors"
          >
            <ArrowLeft size={14} className="text-brand-lime" />
            <span>Return to Chat</span>
          </button>

          {/* Document Switcher */}
          <select
            value={documentId || ''}
            onChange={(e) => onSelectDocument(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-light-border dark:border-dark-border bg-light-elevated dark:bg-dark-elevated text-xs font-mono text-light-text dark:text-dark-text focus:outline-none focus:border-brand-lime font-medium"
          >
            {documents.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.filename} ({doc.page_count} pages)
              </option>
            ))}
          </select>
        </div>

        {/* Page Navigation & Search */}
        <div className="flex items-center gap-3">
          {/* In-page search */}
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-light-muted dark:text-dark-muted" />
            <input
              type="text"
              placeholder="Search in page..."
              value={searchInPage}
              onChange={(e) => setSearchInPage(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg border border-light-border dark:border-dark-border bg-light-elevated dark:bg-dark-elevated text-xs text-light-text dark:text-dark-text focus:outline-none focus:border-brand-lime font-sans"
            />
          </div>

          {/* Page controls */}
          <div className="flex items-center gap-1.5 font-mono text-xs">
            <button
              onClick={handlePrevPage}
              disabled={currentPageNum <= 1}
              className="p-1.5 rounded border border-light-border dark:border-dark-border disabled:opacity-30 hover:border-brand-lime transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-2 py-1 rounded bg-light-elevated dark:bg-dark-elevated border border-light-border dark:border-dark-border text-brand-lime font-bold">
              Page {currentPageNum} / {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPageNum >= totalPages}
              className="p-1.5 rounded border border-light-border dark:border-dark-border disabled:opacity-30 hover:border-brand-lime transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Document Content Area */}
      <div className="flex-1 overflow-y-auto p-8 max-w-5xl mx-auto w-full">
        {loading ? (
          <div className="h-full flex items-center justify-center font-mono text-xs text-brand-lime">
            Loading document structure...
          </div>
        ) : !currentDocContent ? (
          <div className="h-full flex items-center justify-center font-mono text-xs text-light-muted dark:text-dark-muted italic">
            Select a document to inspect contents.
          </div>
        ) : (
          <div className="rounded-2xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface p-8 shadow-xl space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between border-b border-light-border dark:border-dark-border pb-4">
              <div>
                <div className="text-[11px] font-mono text-brand-lime uppercase font-bold tracking-wider">
                  {currentDocContent.filename}
                </div>
                <h2 className="font-display font-bold text-xl text-light-text dark:text-dark-text mt-1">
                  {currentPage?.section_heading || `Page ${currentPageNum}`}
                </h2>
              </div>
              <div className="text-xs font-mono px-2.5 py-1 rounded-full bg-brand-lime/10 text-brand-lime border border-brand-lime/20 font-bold">
                PAGE {currentPageNum} OF {totalPages}
              </div>
            </div>

            {/* Page Body Text */}
            <div className="font-sans text-sm md:text-base leading-relaxed text-light-text dark:text-dark-text whitespace-pre-wrap selection:bg-brand-lime selection:text-black">
              {currentPage ? (
                renderHighlightedText(currentPage.text, searchInPage)
              ) : (
                <span className="italic text-light-muted dark:text-dark-muted">No text on this page.</span>
              )}
            </div>

            {/* Page Footer */}
            <div className="pt-6 border-t border-light-border dark:border-dark-border flex items-center justify-between text-[11px] font-mono text-light-muted dark:text-dark-muted">
              <span>PolicyIQ Integrated Document Viewer</span>
              <span>Exact Page Boundary Preserved</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
