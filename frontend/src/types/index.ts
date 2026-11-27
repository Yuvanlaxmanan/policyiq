export interface DocumentItem {
  id: number;
  filename: string;
  file_type: 'pdf' | 'docx' | 'txt' | string;
  size: number;
  upload_date: string;
  page_count: number;
  chunk_count: number;
  status: 'pending' | 'processing' | 'indexed' | 'error';
  error_message?: string;
  checksum?: string;
  is_duplicate?: boolean;
}

export interface DocumentPage {
  page_number: number;
  text: string;
  section_heading?: string;
}

export interface DocumentContentResponse {
  document_id: number;
  filename: string;
  page_count: number;
  pages: DocumentPage[];
}

export interface Citation {
  document_id: number;
  document_name: string;
  page_number: number;
  section_heading?: string;
  snippet: string;
  score?: number;
}

export interface MessageItem {
  id?: number;
  conversation_id?: number;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  timestamp?: string;
}

export interface ConversationItem {
  id: number;
  title: string;
  created_at: string;
  updated_at: string;
  selected_documents?: number[];
  message_count?: number;
  messages?: MessageItem[];
}

export interface DashboardMetrics {
  total_documents: number;
  indexed_documents: number;
  processing_documents: number;
  error_documents: number;
  total_pages: number;
  total_chunks: number;
  total_questions: number;
  total_conversations: number;
}

export interface DashboardStats {
  metrics: DashboardMetrics;
  recent_documents: DocumentItem[];
  recent_conversations: ConversationItem[];
}
