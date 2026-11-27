import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send,
  Sparkles,
  FileText,
  FileCheck2,
  AlertTriangle,
  ChevronDown,
  Layers,
  HelpCircle,
  ExternalLink,
  PlusCircle,
  RefreshCw,
  Info
} from 'lucide-react';
import { ConversationItem, MessageItem, DocumentItem, Citation } from '../types';
import { submitQuery, getConversation, getDocuments, createConversation } from '../api/client';

interface ChatViewProps {
  conversationId: number | null;
  onSelectConversation: (id: number) => void;
  onOpenViewer: (documentId: number, targetPage?: number) => void;
  onNewChat: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  conversationId,
  onSelectConversation,
  onOpenViewer,
  onNewChat,
}) => {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<number[]>([]);
  const [showDocSelector, setShowDocSelector] = useState<boolean>(false);
  const [expandedCitation, setExpandedCitation] = useState<number | null>(null);
  const [contradictionAlert, setContradictionAlert] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Load documents for document restriction dropdown
  useEffect(() => {
    getDocuments().then((res) => setDocuments(res.items)).catch(console.error);
  }, []);

  // Load messages when conversationId changes
  useEffect(() => {
    if (conversationId) {
      getConversation(conversationId)
        .then((conv) => {
          setMessages(conv.messages || []);
          if (conv.selected_documents && conv.selected_documents.length > 0) {
            setSelectedDocIds(conv.selected_documents);
          }
        })
        .catch(console.error);
    } else {
      setMessages([]);
    }
  }, [conversationId]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (questionText?: string) => {
    const q = questionText || inputQuery;
    if (!q.trim() || loading) return;

    setInputQuery('');
    setLoading(true);
    setContradictionAlert(false);

    // Optimistically add user message
    const tempUserMsg: MessageItem = {
      role: 'user',
      content: q,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await submitQuery({
        question: q,
        conversation_id: conversationId || undefined,
        document_ids: selectedDocIds.length > 0 ? selectedDocIds : undefined,
      });

      if (!conversationId && res.conversation_id) {
        onSelectConversation(res.conversation_id);
      }

      const assistantMsg: MessageItem = {
        role: 'assistant',
        content: res.answer,
        citations: res.citations,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      if (res.contradiction_detected) {
        setContradictionAlert(true);
      }
    } catch (err: any) {
      const errorMsg: MessageItem = {
        role: 'assistant',
        content: `Error: ${err?.response?.data?.detail || 'Failed to process inquiry with RAG pipeline.'}`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const sampleQuestions = [
    "What is the annual leave and PTO accrual policy?",
    "What flight duration qualifies for business class reimbursement?",
    "What is the deadline for reporting a security incident?",
    "Compare the travel expense reporting rules against general reimbursement."
  ];

  const toggleDocSelection = (id: number) => {
    setSelectedDocIds((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
      {/* Top Bar / Document Scope Filter */}
      <div className="border-b border-light-border dark:border-dark-border px-6 py-3 bg-light-surface dark:bg-dark-surface flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setShowDocSelector(!showDocSelector)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-light-border dark:border-dark-border bg-light-elevated dark:bg-dark-elevated text-xs font-mono hover:border-brand-lime transition-colors"
            >
              <Layers size={14} className="text-brand-lime" />
              <span>
                {selectedDocIds.length === 0
                  ? 'Scope: All Documents'
                  : `Scope: ${selectedDocIds.length} Selected`}
              </span>
              <ChevronDown size={13} className="text-light-muted dark:text-dark-muted" />
            </button>

            {showDocSelector && (
              <div className="absolute left-0 mt-2 w-72 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface shadow-2xl z-50 p-2 space-y-1">
                <div className="flex items-center justify-between px-2 py-1 text-[10px] font-mono uppercase text-light-muted dark:text-dark-muted border-b border-light-border dark:border-dark-border">
                  <span>Restrict Queries</span>
                  <button
                    onClick={() => setSelectedDocIds([])}
                    className="text-brand-lime hover:underline"
                  >
                    Reset (All)
                  </button>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-0.5 pt-1 text-xs">
                  {documents.length === 0 ? (
                    <div className="p-3 text-center text-light-muted dark:text-dark-muted font-mono italic text-[11px]">
                      No indexed documents found.
                    </div>
                  ) : (
                    documents.map((doc) => {
                      const isChecked = selectedDocIds.includes(doc.id);
                      return (
                        <div
                          key={doc.id}
                          onClick={() => toggleDocSelection(doc.id)}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-brand-lime/10 text-brand-lime font-medium'
                              : 'hover:bg-light-elevated dark:hover:bg-dark-elevated text-light-text dark:text-dark-text'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="rounded border-dark-border accent-brand-lime"
                          />
                          <span className="truncate text-[11px] font-mono">{doc.filename}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <span className="text-[11px] font-mono text-light-muted dark:text-dark-muted hidden sm:inline">
            Retrieval: Top 5 semantic chunks
          </span>
        </div>

        <button
          onClick={onNewChat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-border dark:border-dark-border bg-light-elevated dark:bg-dark-elevated text-xs font-mono text-light-text dark:text-dark-text hover:border-brand-lime transition-colors"
        >
          <PlusCircle size={14} className="text-brand-lime" />
          <span>New Thread</span>
        </button>
      </div>

      {/* Contradiction Warning Banner */}
      {contradictionAlert && (
        <div className="px-6 py-2.5 bg-brand-coral/10 border-b border-brand-coral/30 text-brand-coral text-xs font-mono flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} />
            <span>Policy Contradiction Detected: Retained sources present conflicting provisions.</span>
          </div>
          <button onClick={() => setContradictionAlert(false)} className="underline text-[11px]">
            Dismiss
          </button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 max-w-4xl mx-auto w-full">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-brand-lime/10 text-brand-lime flex items-center justify-center font-display font-bold text-2xl border border-brand-lime/20 shadow-lg">
              <Sparkles size={28} />
            </div>

            <div className="max-w-md space-y-2">
              <h2 className="font-display font-bold text-2xl text-light-text dark:text-dark-text">
                Ask PolicyIQ Anything
              </h2>
              <p className="text-xs text-light-muted dark:text-dark-muted leading-relaxed">
                Every answer is grounded in your uploaded documents with precise page-level citations. Generic hallucinations are actively blocked.
              </p>
            </div>

            {/* Starter Questions */}
            <div className="w-full max-w-lg space-y-2 pt-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-light-muted dark:text-dark-muted font-semibold">
                Suggested Policy Inquiries
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {sampleQuestions.map((sq, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(sq)}
                    className="p-3 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:border-brand-lime/40 transition-colors text-xs text-light-text dark:text-dark-text leading-snug"
                  >
                    "{sq}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              } space-y-2`}
            >
              <div className="flex items-center gap-2 text-[10px] font-mono text-light-muted dark:text-dark-muted px-1">
                {msg.role === 'user' ? (
                  <span>YOU</span>
                ) : (
                  <div className="flex items-center gap-1.5 text-brand-lime font-bold">
                    <Sparkles size={11} />
                    <span>POLICYIQ ASSISTANT</span>
                  </div>
                )}
                {msg.timestamp && (
                  <span>• {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                )}
              </div>

              {/* Message Content Bubble */}
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed max-w-3xl ${
                  msg.role === 'user'
                    ? 'bg-brand-lime text-black font-medium rounded-tr-sm shadow-md'
                    : 'bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border text-light-text dark:text-dark-text rounded-tl-sm shadow-sm'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none text-xs leading-relaxed space-y-2">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}

                {/* Citations Block for Assistant Messages */}
                {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-light-border dark:border-dark-border space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-light-muted dark:text-dark-muted font-bold flex items-center gap-1.5">
                      <FileCheck2 size={12} className="text-brand-lime" />
                      <span>Verified Evidence Passages ({msg.citations.length})</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {msg.citations.map((cite, cIdx) => (
                        <div key={cIdx} className="relative group">
                          <button
                            onClick={() => onOpenViewer(cite.document_id, cite.page_number)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-light-elevated dark:bg-dark-elevated hover:bg-brand-lime/10 border border-light-border dark:border-dark-border hover:border-brand-lime text-[11px] font-mono text-light-text dark:text-dark-text transition-colors"
                          >
                            <FileText size={11} className="text-brand-coral" />
                            <span className="font-semibold">{cite.document_name}</span>
                            <span className="text-brand-lime font-bold">p.{cite.page_number}</span>
                            <ExternalLink size={10} className="text-light-muted dark:text-dark-muted" />
                          </button>

                          {/* Hover Tooltip showing snippet */}
                          <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block w-72 p-3 rounded-lg bg-light-elevated dark:bg-dark-elevated border border-light-border dark:border-dark-border shadow-2xl z-30 text-[11px] font-mono text-light-text dark:text-dark-text">
                            <div className="text-[10px] text-brand-lavender font-bold uppercase mb-1">
                              {cite.section_heading || 'Section Reference'}
                            </div>
                            <p className="italic text-light-muted dark:text-dark-muted leading-tight">
                              "{cite.snippet}"
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-3 p-4 rounded-xl border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface max-w-sm">
            <div className="w-5 h-5 rounded-full border-2 border-brand-lime border-t-transparent animate-spin"></div>
            <span className="text-xs font-mono text-brand-lime">
              Searching vector index & synthesizing grounded evidence...
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box Area */}
      <div className="p-4 border-t border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="max-w-4xl mx-auto relative flex items-center"
        >
          <input
            type="text"
            placeholder="Ask a question about your uploaded policies (e.g. 'What is the leave policy?')..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            disabled={loading}
            className="w-full pl-4 pr-12 py-3.5 rounded-xl border border-light-border dark:border-dark-border bg-light-elevated dark:bg-dark-elevated text-xs md:text-sm text-light-text dark:text-dark-text placeholder:text-light-muted dark:placeholder:text-dark-muted focus:outline-none focus:border-brand-lime font-sans shadow-inner transition-colors"
          />

          <button
            type="submit"
            disabled={!inputQuery.trim() || loading}
            className="absolute right-2.5 p-2 rounded-lg bg-brand-lime hover:bg-brand-limeHover disabled:opacity-40 text-black font-semibold transition-all shadow-sm"
          >
            <Send size={16} />
          </button>
        </form>

        <div className="mt-2 text-center text-[10px] font-mono text-light-muted dark:text-dark-muted">
          PolicyIQ is constrained to retrieved document evidence • Never invents page numbers or citations
        </div>
      </div>
    </div>
  );
};
