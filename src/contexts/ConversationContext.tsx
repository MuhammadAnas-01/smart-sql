
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Conversation } from '../types';
import { conversationAPI } from '../utils/api';

interface ConversationState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  loading: boolean;
  error: string | null;
}

interface ConversationContextType extends ConversationState {
  loadConversations: () => Promise<void>;
  loadConversation: (id: string) => Promise<void>;
  createConversation: (title: string, type: string, connectionConfig: any) => Promise<Conversation>;
  uploadFile: (file: File, title: string, type: string) => Promise<Conversation>;
  sendMessage: (conversationId: string, content: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  clearError: () => void;
  setCurrentConversation: (conversation: Conversation | null) => void;
}

type ConversationAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CONVERSATIONS'; payload: Conversation[] }
  | { type: 'SET_CURRENT_CONVERSATION'; payload: Conversation | null }
  | { type: 'ADD_CONVERSATION'; payload: Conversation }
  | { type: 'UPDATE_CONVERSATION'; payload: Conversation }
  | { type: 'REMOVE_CONVERSATION'; payload: string }
  | { type: 'ADD_MESSAGE'; payload: { conversationId: string; message: any } }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' };

const initialState: ConversationState = {
  conversations: [],
  currentConversation: null,
  loading: false,
  error: null,
};

const conversationReducer = (state: ConversationState, action: ConversationAction): ConversationState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'SET_CONVERSATIONS':
      return {
        ...state,
        conversations: action.payload.map(conv => ({
          ...conv,
          messages: conv.messages ?? [],
        })),
        loading: false,
      };

    case 'SET_CURRENT_CONVERSATION':
      return {
        ...state,
        currentConversation: action.payload
          ? { ...action.payload, messages: action.payload.messages ?? [] }
          : null,
        loading: false,
      };

    case 'ADD_CONVERSATION':
      return {
        ...state,
        conversations: [
          { ...action.payload, messages: action.payload.messages ?? [] },
          ...state.conversations,
        ],
        loading: false,
      };

    case 'UPDATE_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.map(conv =>
          conv._id === action.payload._id
            ? { ...action.payload, messages: action.payload.messages ?? [] }
            : conv
        ),
        currentConversation:
          state.currentConversation?._id === action.payload._id
            ? { ...action.payload, messages: action.payload.messages ?? [] }
            : state.currentConversation,
        loading: false,
      };

    case 'REMOVE_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.filter(conv => conv._id !== action.payload),
        currentConversation:
          state.currentConversation?._id === action.payload ? null : state.currentConversation,
        loading: false,
      };

    case 'ADD_MESSAGE':
      return {
        ...state,
        conversations: state.conversations.map(conv =>
          conv._id === action.payload.conversationId
            ? { ...conv, messages: [...(conv.messages ?? []), action.payload.message] }
            : conv
        ),
        currentConversation:
          state.currentConversation?._id === action.payload.conversationId
            ? {
                ...state.currentConversation,
                messages: [...(state.currentConversation.messages ?? []), action.payload.message],
              }
            : state.currentConversation,
      };

    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    default:
      return state;
  }
};

const ConversationContext = createContext<ConversationContextType | undefined>(undefined);

export const useConversation = () => {
  const context = useContext(ConversationContext);
  if (!context) {
    throw new Error('useConversation must be used within a ConversationProvider');
  }
  return context;
};

interface ConversationProviderProps {
  children: ReactNode;
}

export const ConversationProvider: React.FC<ConversationProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(conversationReducer, initialState);

  const loadConversations = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await conversationAPI.getConversations();
      dispatch({ type: 'SET_CONVERSATIONS', payload: response.data.conversations });
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error.message || 'Failed to load conversations';
      dispatch({ type: 'SET_ERROR', payload: message });
    }
  };

  const loadConversation = async (id: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await conversationAPI.getConversation(id);
      dispatch({ type: 'SET_CURRENT_CONVERSATION', payload: response.data.conversation });
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error.message || 'Failed to load conversation';
      dispatch({ type: 'SET_ERROR', payload: message });
    }
  };

  const createConversation = async (
    title: string,
    type: string,
    connectionConfig: any
  ): Promise<Conversation> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await conversationAPI.createConversation({ title, type, connectionConfig });
      dispatch({ type: 'ADD_CONVERSATION', payload: response.data.conversation });
      return response.data.conversation;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error.message || 'Failed to create conversation';
      dispatch({ type: 'SET_ERROR', payload: message });
      throw new Error(message);
    }
  };

  const uploadFile = async (file: File, title: string, type: string): Promise<Conversation> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);
      formData.append('type', type);

      const response = await conversationAPI.uploadFile(formData);
      dispatch({ type: 'ADD_CONVERSATION', payload: response.data.conversation });
      return response.data.conversation;
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error.message || 'Failed to upload file';
      dispatch({ type: 'SET_ERROR', payload: message });
      throw new Error(message);
    }
  };

  const sendMessage = async (conversationId: string, content: string) => {
    try {
      const response = await conversationAPI.sendMessage(conversationId, content);

      // Add user message
      const userMessage = {
        role: 'user' as const,
        content,
        timestamp: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_MESSAGE', payload: { conversationId, message: userMessage } });

      // Add assistant message
      const assistantMessage = {
        role: 'assistant' as const,
        content: response.data.message,
        timestamp: new Date().toISOString(),
        metadata: {
          sqlQuery: response.data.sqlQuery,
          explanation: response.data.explanation,
          chartConfig: response.data.chartConfig,
        },
      };
      dispatch({ type: 'ADD_MESSAGE', payload: { conversationId, message: assistantMessage } });
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error.message || 'Failed to send message';
      dispatch({ type: 'SET_ERROR', payload: message });
    }
  };

  const deleteConversation = async (id: string) => {
    try {
      await conversationAPI.deleteConversation(id);
      dispatch({ type: 'REMOVE_CONVERSATION', payload: id });
    } catch (error: any) {
      const message =
        error?.response?.data?.message || error.message || 'Failed to delete conversation';
      dispatch({ type: 'SET_ERROR', payload: message });
    }
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const setCurrentConversation = (conversation: Conversation | null) => {
    dispatch({ type: 'SET_CURRENT_CONVERSATION', payload: conversation });
  };

  const value: ConversationContextType = {
    ...state,
    loadConversations,
    loadConversation,
    createConversation,
    uploadFile,
    sendMessage,
    deleteConversation,
    clearError,
    setCurrentConversation,
  };

  return (
    <ConversationContext.Provider value={value}>
      {children}
    </ConversationContext.Provider>
  );
};
