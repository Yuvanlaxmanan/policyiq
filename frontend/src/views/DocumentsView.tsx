import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Search,
  Filter,
  Trash2,
  RefreshCw,
  FileText,
  FileCheck2,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
  XCircle,
  FileUp,
  FileCode
} from 'lucide-react';
import { DocumentItem } from '../types';
import { getDocuments, uploadDocuments, deleteDocument, reprocessDocument } from '../api/client';

interface DocumentsViewProps {
  onOpenViewer: (documentId: number) => void;
  onRefreshStats: () => void;
}

export const DocumentsView: React.FC<DocumentsViewProps> = ({ onOpenViewer, onRefreshStats }) => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchDocs = async () => {
    setLoading(true);
    try {
      const data = await getDocuments({
        q: searchQuery || undefined,
        status: statusFilter || undefined,
        file_type: typeFilter || undefined,
      });
      setDocuments(data.items);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, [searchQuery, statusFilter, typeFilter]);

  const handleUploadFiles = async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    setNotification(null);
    try {
      const res = await uploadDocuments(files);
      const docs = res.documents || [];
      const duplicates = docs.filter((d: any) => d.is_duplicate);
      const successful = docs.filter((d: any) => !d.is_duplicate && d.status === 'indexed');
      
      let msg = `Processed ${docs.length} file(s). `;
      if (successful.length > 0) msg += `${successful.length} successfully indexed. `;
      if (duplicates.length > 0) msg += `(${duplicates.length} duplicate skipped).`;

      setNotification({ type: 'success', text: msg });
      fetchDocs();
      onRefreshStats();
    } catch (err: any) {
      setNotification({
        type: 'error',
        text: err?.response?.data?.detail || 'Failed to upload and parse documents.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleDelete = async (id: number, filename: string) => {
    if (!window.confirm(`Are you sure you want to delete "${filename}" and its vector embeddings?`)) return;
    try {
      await deleteDocument(id);
      setNotification({ type: 'info', text: `Deleted document: ${filename}` });
      fetchDocs();
      onRefreshStats();
    } catch (err: any) {
      setNotification({ type: 'error', text: 'Failed to delete document.' });
    }
  };

  const handleReprocess = async (id: number) => {
    try {
      await reprocessDocument(id);
      setNotification({ type: 'info', text: 'Document re-indexing triggered.' });
      fetchDocs();
      onRefreshStats();
    } catch (err: any) {
      setNotification({ type: 'error', text: 'Reprocessing failed.' });
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 max-w-7xl mx-auto space-y-6">
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-light-border dark:border-dark-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand-lime uppercase tracking-wider mb-1">
            <span>Repository</span>
            <span>•</span>
            <span>Document Ingestion</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-light-text dark:text-dark-text">
            Policy Document Library
          </h1>
          <p className="text-sm text-light-muted dark:text-dark-muted mt-1">
            Upload and manage institutional regulations, compliance handbooks, and operational policies.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand-lime hover:bg-brand-limeHover text-black text-sm font-semibold transition-all shadow-md"
        >
          <Upload size={16} />
          <span>{uploading ? 'Processing Binaries...' : 'Upload Policies'}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          onChange={(e) => e.target.files && handleUploadFiles(Array.from(e.target.files))}
          className="hidden"
        />
      </div>

      {/* Notifications */}
      {notification && (
        <div
          className={`p-3.5 rounded-lg text-xs font-mono flex items-center justify-between ${
            notification.type === 'success'
              ? 'bg-brand-lime/10 border border-brand-lime/30 text-brand-lime'
              : notification.type === 'error'
              ? 'bg-red-500/10 border border-red-500/30 text-red-400'
              : 'bg-brand-lavender/10 border border-brand-lavender/30 text-brand-lavender'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' && <CheckCircle2 size={16} />}
            {notification.type === 'error' && <XCircle size={16} />}
            {notification.type === 'info' && <AlertCircle size={16} />}
            <span>{notification.text}</span>
          </div>
          <button onClick={() => setNotification(null)} className="underline font-semibold ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-brand-lime bg-brand-lime/5 scale-[1.005]'
            : 'border-light-border dark:border-dark-border bg-light-surface/50 dark:bg-dark-surface/50 hover:border-brand-lime/40'
        }`}
      >
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-brand-lime/10 text-brand-lime flex items-center justify-center">
          <FileUp size={24} />
        </div>
        <h3 className="font-display font-bold text-base text-light-text dark:text-dark-text">
          Drag & Drop Policy Documents Here
        </h3>
        <p className="text-xs text-light-muted dark:text-dark-muted mt-1 max-w-md mx-auto">
          Supports multi-file upload for <strong className="text-brand-lime font-mono">.PDF</strong>, <strong className="text-brand-coral font-mono">.DOCX</strong>, and <strong className="text-brand-lavender font-mono">.TXT</strong> documents up to 50MB. Automatic duplicate SHA-256 detection enabled.
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-light-muted dark:text-dark-muted" />
          <input
            type="text"
            placeholder="Search documents by filename..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-xs text-light-text dark:text-dark-text placeholder:text-light-muted dark:placeholder:text-dark-muted focus:outline-none focus:border-brand-lime font-sans"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-xs text-light-text dark:text-dark-text focus:outline-none focus:border-brand-lime font-mono"
          >
            <option value="">All Statuses</option>
            <option value="indexed">Indexed & Ready</option>
            <option value="processing">Processing</option>
            <option value="error">Error</option>
          </select>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface text-xs text-light-text dark:text-dark-text focus:outline-none focus:border-brand-lime font-mono"
          >
            <option value="">All File Types</option>
            <option value="pdf">PDF (.pdf)</option>
            <option value="docx">Word (.docx)</option>
            <option value="txt">Text (.txt)</option>
          </select>
        </div>
      </div>

      {/* Document Library Table */}
      <div className="rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border bg-light-elevated/70 dark:bg-dark-elevated/70 font-mono text-light-muted dark:text-dark-muted uppercase text-[10px]">
                <th className="py-3 px-4">Document</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Pages</th>
                <th className="py-3 px-3">Chunks</th>
                <th className="py-3 px-3">Size</th>
                <th className="py-3 px-3">Upload Date</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border dark:divide-dark-border">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-light-muted dark:text-dark-muted font-mono italic">
                    Loading document index...
                  </td>
                </tr>
              ) : documents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-light-muted dark:text-dark-muted font-mono italic">
                    No documents found matching your filters. Upload a policy above.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-light-elevated/50 dark:hover:bg-dark-elevated/50 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-medium text-light-text dark:text-dark-text max-w-xs truncate">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-brand-lime shrink-0" />
                        <span className="truncate font-semibold">{doc.filename}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                        {doc.file_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-mono">{doc.page_count}</td>
                    <td className="py-3.5 px-3 font-mono">{doc.chunk_count}</td>
                    <td className="py-3.5 px-3 font-mono">{(doc.size / 1024).toFixed(1)} KB</td>
                    <td className="py-3.5 px-3 font-mono text-light-muted dark:text-dark-muted">
                      {new Date(doc.upload_date).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full capitalize font-semibold ${
                          doc.status === 'indexed'
                            ? 'bg-brand-lime/15 text-brand-lime border border-brand-lime/30'
                            : doc.status === 'error'
                            ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                            : 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onOpenViewer(doc.id)}
                          title="Open in Document Viewer"
                          className="p-1 rounded text-light-muted dark:text-dark-muted hover:text-brand-lime transition-colors"
                        >
                          <ExternalLink size={14} />
                        </button>
                        <button
                          onClick={() => handleReprocess(doc.id)}
                          title="Reprocess and re-chunk"
                          className="p-1 rounded text-light-muted dark:text-dark-muted hover:text-brand-lavender transition-colors"
                        >
                          <RefreshCw size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id, doc.filename)}
                          title="Delete Document"
                          className="p-1 rounded text-light-muted dark:text-dark-muted hover:text-brand-coral transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
