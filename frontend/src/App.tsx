import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { LandingPageView } from './views/LandingPageView';
import { DashboardView } from './views/DashboardView';
import { DocumentsView } from './views/DocumentsView';
import { ChatView } from './views/ChatView';
import { DocumentViewerView } from './views/DocumentViewerView';
import { ConversationItem, DashboardStats } from './types';
import { getConversations, getDashboardStats, deleteConversation, createConversation } from './api/client';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadingStats, setLoadingStats] = useState<boolean>(true);

  // Document Viewer targets
  const [viewerDocId, setViewerDocId] = useState<number | null>(null);
  const [viewerTargetPage, setViewerTargetPage] = useState<number | null>(null);

  const refreshConversations = async () => {
    try {
      const convs = await getConversations();
      setConversations(convs);
    } catch (e) {
      console.error(e);
    }
  };

  const refreshStats = async () => {
    setLoadingStats(true);
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    refreshConversations();
    refreshStats();
  }, []);

  const handleSelectConversation = (id: number) => {
    setActiveConversationId(id);
    setCurrentView('chat');
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setCurrentView('chat');
  };

  const handleDeleteConversation = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Delete this conversation thread?')) return;
    try {
      await deleteConversation(id);
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
      refreshConversations();
      refreshStats();
    } catch (err) {
      console.error('Failed to delete conversation', err);
    }
  };

  const handleOpenViewer = (documentId: number, targetPage?: number) => {
    setViewerDocId(documentId);
    setViewerTargetPage(targetPage || 1);
    setCurrentView('viewer');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-light-bg dark:bg-dark-bg transition-colors font-sans">
      {/* If current view is landing page, show it full-bleed with option to enter app */}
      {currentView === 'landing' ? (
        <LandingPageView onEnterApp={() => setCurrentView('dashboard')} />
      ) : (
        <>
          {/* Main Sidebar */}
          <Sidebar
            currentView={currentView}
            onNavigate={(view) => {
              setCurrentView(view);
              if (view === 'dashboard') refreshStats();
            }}
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelectConversation={handleSelectConversation}
            onNewChat={handleNewChat}
            onDeleteConversation={handleDeleteConversation}
          />

          {/* Active Main View */}
          <main className="flex-1 flex flex-col h-full overflow-hidden">
            {currentView === 'dashboard' && (
              <DashboardView
                stats={stats}
                loading={loadingStats}
                onNavigate={setCurrentView}
                onUploadSuccess={() => {
                  refreshStats();
                  refreshConversations();
                }}
                onSelectConversation={handleSelectConversation}
              />
            )}

            {currentView === 'documents' && (
              <DocumentsView
                onOpenViewer={handleOpenViewer}
                onRefreshStats={refreshStats}
              />
            )}

            {currentView === 'chat' && (
              <ChatView
                conversationId={activeConversationId}
                onSelectConversation={(id) => {
                  setActiveConversationId(id);
                  refreshConversations();
                  refreshStats();
                }}
                onOpenViewer={handleOpenViewer}
                onNewChat={handleNewChat}
              />
            )}

            {currentView === 'viewer' && (
              <DocumentViewerView
                documentId={viewerDocId}
                targetPage={viewerTargetPage}
                onSelectDocument={(id) => setViewerDocId(id)}
                onBackToChat={() => setCurrentView('chat')}
              />
            )}
          </main>
        </>
      )}
    </div>
  );
};
