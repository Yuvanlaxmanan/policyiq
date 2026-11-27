import axios from 'axios';
import {
  DocumentItem,
  DocumentContentResponse,
  DashboardStats,
  ConversationItem,
  MessageItem
} from '../types';

const API_BASE = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getHealth = async () => {
  const res = await api.get('/health');
  return res.data;
};

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const res = await api.get('/dashboard/stats');
  return res.data;
};

export const getDocuments = async (params?: { q?: string; status?: string; file_type?: string }) => {
  const res = await api.get<{ total: number; items: DocumentItem[] }>('/documents', { params });
  return res.data;
};

export const getDocument = async (id: number): Promise<DocumentItem> => {
  const res = await api.get(`/documents/${id}`);
  return res.data;
};

export const getDocumentContent = async (id: number): Promise<DocumentContentResponse> => {
  const res = await api.get(`/documents/${id}/content`);
  return res.data;
};

export const uploadDocuments = async (files: File[]) => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });
  const res = await api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export const deleteDocument = async (id: number) => {
  const res = await api.delete(`/documents/${id}`);
  return res.data;
};

export const reprocessDocument = async (id: number) => {
  const res = await api.post(`/documents/${id}/reprocess`);
  return res.data;
};

export const getConversations = async (): Promise<ConversationItem[]> => {
  const res = await api.get('/chat/conversations');
  return res.data;
};

export const getConversation = async (id: number): Promise<ConversationItem> => {
  const res = await api.get(`/chat/conversations/${id}`);
  return res.data;
};

export const createConversation = async (title?: string, selected_documents?: number[]): Promise<ConversationItem> => {
  const res = await api.post('/chat/conversations', { title, selected_documents });
  return res.data;
};

export const deleteConversation = async (id: number) => {
  const res = await api.delete(`/chat/conversations/${id}`);
  return res.data;
};

export const submitQuery = async (params: {
  question: string;
  conversation_id?: number;
  document_ids?: number[];
}) => {
  const res = await api.post<{
    conversation_id: number;
    conversation_title: string;
    answer: string;
    citations: any[];
    contradiction_detected: boolean;
  }>('/chat/query', params);
  return res.data;
};
