import React from 'react';
import {
  LayoutDashboard,
  Files,
  MessageSquareText,
  FileSearch,
  Sparkles,
  Sun,
  Moon,
  PlusCircle,
  Trash2,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ConversationItem } from '../types';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  conversations: ConversationItem[];
  activeConversationId?: number | null;
  onSelectConversation: (id: number) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: number, e: React.MouseEvent) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
}) => {
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'documents', label: 'Policy Library', icon: Files },
    { id: 'chat', label: 'AI Policy Assistant', icon: MessageSquareText },
    { id: 'viewer', label: 'Document Viewer', icon: FileSearch },
  ];

  return (
    <aside className="w-64 border-r border-dark-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col h-screen select-none transition-colors">
      {/* Brand Header */}
      <div className="p-5 border-b border-dark-border dark:border-dark-border flex items-center justify-between">
        <div 
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-8 h-8 rounded-lg bg-brand-lime flex items-center justify-center font-display font-bold text-black text-lg shadow-sm group-hover:scale-105 transition-transform">
            P
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-lg tracking-tight text-light-text dark:text-dark-text">
                Policy<span className="text-brand-lime">IQ</span>
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-brand-lime/10 text-brand-lime border border-brand-lime/20">
                RAG v1.0
              </span>
            </div>
            <p className="text-[11px] text-light-muted dark:text-dark-muted font-mono tracking-tight">
              Enterprise Intelligence
            </p>
          </div>
        </div>

        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-1.5 rounded-md text-light-muted dark:text-dark-muted hover:text-light-text dark:hover:text-dark-text hover:bg-light-elevated dark:hover:bg-dark-elevated transition-colors"
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* Primary Navigation */}
      <div className="p-3">
        <div className="text-[10px] font-mono uppercase tracking-wider text-light-muted dark:text-dark-muted px-3 py-1 font-semibold">
          Platform
        </div>
        <nav className="space-y-1 mt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-lime text-black font-semibold shadow-sm'
                    : 'text-light-text/80 dark:text-dark-text/80 hover:bg-light-elevated dark:hover:bg-dark-elevated hover:text-light-text dark:hover:text-dark-text'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-black' : 'text-brand-lime'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Conversations Section */}
      <div className="flex-1 flex flex-col min-h-0 px-3 py-2 border-t border-dark-border dark:border-dark-border">
        <div className="flex items-center justify-between px-3 py-1 mb-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-light-muted dark:text-dark-muted font-semibold">
            Conversations
          </span>
          <button
            onClick={onNewChat}
            title="Start New Conversation"
            className="flex items-center gap-1 text-[11px] text-brand-lime hover:underline font-mono"
          >
            <PlusCircle size={13} />
            <span>New</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-0.5 pr-1 text-xs">
          {conversations.length === 0 ? (
            <div className="px-3 py-4 text-center text-light-muted dark:text-dark-muted italic text-[11px]">
              No active discussions yet.
            </div>
          ) : (
            conversations.map((conv) => {
              const isActive = activeConversationId === conv.id && currentView === 'chat';
              return (
                <div
                  key={conv.id}
                  onClick={() => onSelectConversation(conv.id)}
                  className={`group relative flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-light-elevated dark:bg-dark-elevated text-brand-lime font-medium border-l-2 border-brand-lime'
                      : 'text-light-text/70 dark:text-dark-text/70 hover:bg-light-elevated/50 dark:hover:bg-dark-elevated/50 hover:text-light-text dark:hover:text-dark-text'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-6">
                    <MessageSquareText size={14} className="shrink-0 text-light-muted dark:text-dark-muted" />
                    <span className="truncate">{conv.title}</span>
                  </div>
                  <button
                    onClick={(e) => onDeleteConversation(conv.id, e)}
                    title="Delete thread"
                    className="opacity-0 group-hover:opacity-100 text-light-muted dark:text-dark-muted hover:text-brand-coral transition-opacity"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-dark-border dark:border-dark-border bg-light-bg/50 dark:bg-dark-bg/50">
        <div className="flex items-center justify-between text-[11px] font-mono text-light-muted dark:text-dark-muted">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-brand-lime animate-pulse"></span>
            <span>RAG Engine Online</span>
          </div>
          <button
            onClick={() => onNavigate('landing')}
            className="hover:text-brand-lime flex items-center gap-0.5"
            title="View Product Overview"
          >
            <span>About</span>
            <ExternalLink size={10} />
          </button>
        </div>
      </div>
    </aside>
  );
};
