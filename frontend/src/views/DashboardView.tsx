import React, { useState } from 'react';
import {
  Files,
  FileCheck2,
  FileClock,
  HelpCircle,
  MessageSquareText,
  Upload,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Layers
} from 'lucide-react';
import { DashboardStats, DocumentItem } from '../types';

interface DashboardViewProps {
  stats: DashboardStats | null;
  loading: boolean;
  onNavigate: (view: string) => void;
  onUploadSuccess: () => void;
  onSelectConversation: (id: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  loading,
  onNavigate,
  onUploadSuccess,
  onSelectConversation
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  const handleQuickUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const files = Array.from(e.target.files);
    setUploading(true);
    setUploadMessage(null);
    try {
      const { uploadDocuments } = await import('../api/client');
      await uploadDocuments(files);
      setUploadMessage(`Successfully ingested ${files.length} document(s).`);
      onUploadSuccess();
    } catch (err: any) {
      setUploadMessage(err?.response?.data?.detail || 'Failed to upload documents.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const metrics = stats?.metrics || {
    total_documents: 0,
    indexed_documents: 0,
    processing_documents: 0,
    error_documents: 0,
    total_pages: 0,
    total_chunks: 0,
    total_questions: 0,
    total_conversations: 0,
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-light-border dark:border-dark-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand-lime uppercase tracking-wider mb-1">
            <span className="w-2 h-2 rounded-full bg-brand-lime"></span>
            Operational Intelligence
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-light-text dark:text-dark-text">
            Policy Intelligence Dashboard
          </h1>
          <p className="text-sm text-light-muted dark:text-dark-muted mt-1">
            Real-time telemetry, vector chunk indexes, and compliance inquiry metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:border-brand-lime/50 text-sm font-medium cursor-pointer transition-colors shadow-sm">
            <Upload size={16} className="text-brand-lime" />
            <span>{uploading ? 'Ingesting...' : 'Quick Upload'}</span>
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.txt"
              onChange={handleQuickUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>

          <button
            onClick={() => onNavigate('chat')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand-lime hover:bg-brand-limeHover text-black text-sm font-semibold transition-all shadow-md group"
          >
            <Sparkles size={16} />
            <span>Ask Policy Assistant</span>
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {uploadMessage && (
        <div className="p-3.5 rounded-lg bg-brand-lime/10 border border-brand-lime/30 text-xs font-mono text-brand-lime flex items-center justify-between">
          <span>{uploadMessage}</span>
          <button onClick={() => setUploadMessage(null)} className="underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface">
          <div className="flex items-center justify-between text-light-muted dark:text-dark-muted mb-3">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Total Documents</span>
            <Files size={18} className="text-brand-lime" />
          </div>
          <div className="font-display text-3xl font-bold text-light-text dark:text-dark-text">
            {metrics.total_documents}
          </div>
          <div className="mt-2 flex items-center gap-2 text-[11px] font-mono text-light-muted dark:text-dark-muted">
            <span className="text-brand-lime font-bold">{metrics.indexed_documents} Ready</span>
            <span>•</span>
            <span>{metrics.processing_documents} Processing</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface">
          <div className="flex items-center justify-between text-light-muted dark:text-dark-muted mb-3">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Pages Indexed</span>
            <FileCheck2 size={18} className="text-brand-lavender" />
          </div>
          <div className="font-display text-3xl font-bold text-light-text dark:text-dark-text">
            {metrics.total_pages}
          </div>
          <div className="mt-2 text-[11px] font-mono text-light-muted dark:text-dark-muted">
            Across PDF, DOCX, & TXT binaries
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface">
          <div className="flex items-center justify-between text-light-muted dark:text-dark-muted mb-3">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Active Vector Chunks</span>
            <Layers size={18} className="text-brand-coral" />
          </div>
          <div className="font-display text-3xl font-bold text-light-text dark:text-dark-text">
            {metrics.total_chunks}
          </div>
          <div className="mt-2 text-[11px] font-mono text-light-muted dark:text-dark-muted">
            800–1000 char semantic splits
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface">
          <div className="flex items-center justify-between text-light-muted dark:text-dark-muted mb-3">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold">Questions Answered</span>
            <HelpCircle size={18} className="text-brand-lime" />
          </div>
          <div className="font-display text-3xl font-bold text-light-text dark:text-dark-text">
            {metrics.total_questions}
          </div>
          <div className="mt-2 text-[11px] font-mono text-light-muted dark:text-dark-muted">
            Across {metrics.total_conversations} persistent threads
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Documents & Recent Conversations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Documents Table Card */}
        <div className="rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-bold text-base text-light-text dark:text-dark-text">
                  Recent Policy Documents
                </h3>
                <p className="text-xs text-light-muted dark:text-dark-muted">
                  Latest uploaded compliance manuals and rulebooks
                </p>
              </div>
              <button
                onClick={() => onNavigate('documents')}
                className="text-xs font-mono text-brand-lime hover:underline flex items-center gap-1"
              >
                <span>View Library</span>
                <ArrowRight size={12} />
              </button>
            </div>

            {(!stats?.recent_documents || stats.recent_documents.length === 0) ? (
              <div className="py-8 text-center text-xs text-light-muted dark:text-dark-muted font-mono italic">
                No policy documents uploaded yet. Use Quick Upload above.
              </div>
            ) : (
              <div className="space-y-2.5">
                {stats.recent_documents.map((doc: DocumentItem) => (
                  <div
                    key={doc.id}
                    onClick={() => onNavigate('documents')}
                    className="p-3 rounded-lg border border-light-border dark:border-dark-border bg-light-elevated dark:bg-dark-elevated hover:border-brand-lime/40 cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <span className="text-[10px] font-mono uppercase font-bold px-1.5 py-0.5 rounded bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                        {doc.file_type}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate text-light-text dark:text-dark-text">
                          {doc.filename}
                        </div>
                        <div className="text-[10px] font-mono text-light-muted dark:text-dark-muted">
                          {doc.page_count} pages • {(doc.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                    </div>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full capitalize font-semibold ${
                      doc.status === 'indexed'
                        ? 'bg-brand-lime/15 text-brand-lime border border-brand-lime/30'
                        : doc.status === 'error'
                        ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                        : 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Conversations Card */}
        <div className="rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-bold text-base text-light-text dark:text-dark-text">
                  Recent Policy Inquiries
                </h3>
                <p className="text-xs text-light-muted dark:text-dark-muted">
                  Past grounded Q&A threads and audit logs
                </p>
              </div>
              <button
                onClick={() => onNavigate('chat')}
                className="text-xs font-mono text-brand-lime hover:underline flex items-center gap-1"
              >
                <span>Open Assistant</span>
                <ArrowRight size={12} />
              </button>
            </div>

            {(!stats?.recent_conversations || stats.recent_conversations.length === 0) ? (
              <div className="py-8 text-center text-xs text-light-muted dark:text-dark-muted font-mono italic">
                No conversations initiated yet. Start a dialogue with the AI Assistant.
              </div>
            ) : (
              <div className="space-y-2.5">
                {stats.recent_conversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => {
                      onSelectConversation(conv.id);
                      onNavigate('chat');
                    }}
                    className="p-3 rounded-lg border border-light-border dark:border-dark-border bg-light-elevated dark:bg-dark-elevated hover:border-brand-lime/40 cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <MessageSquareText size={16} className="text-brand-lavender shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate text-light-text dark:text-dark-text">
                          {conv.title}
                        </div>
                        <div className="text-[10px] font-mono text-light-muted dark:text-dark-muted">
                          {conv.message_count} messages • {new Date(conv.updated_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-light-muted dark:text-dark-muted shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
