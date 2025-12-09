import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useConversation } from '../contexts/ConversationContext';
import { 
  PaperAirplaneIcon, 
  CodeBracketIcon, 
  ChartBarIcon,
  DocumentTextIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import ChatMessage from '../components/ChatMessage';
import QueryDisplay from '../components/QueryDisplay';
import ChartDisplay from '../components/ChartDisplay';
import DataPreview from '../components/DataPreview';

const Conversation: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { 
    currentConversation, 
    loadConversation, 
    sendMessage, 
    deleteConversation,
    loading 
  } = useConversation();
    console.log("🚀 ~ Conversation ~ loading:", loading)
  
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [showQuery, setShowQuery] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id) {
      loadConversation(id);
    }
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [currentConversation?.messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sending || !id) return;

    setSending(true);
    try {
      await sendMessage(id, message);
      setMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteConversation = async () => {
    if (!id) return;
    
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      await deleteConversation(id);
      navigate('/');
    }
  };

  const handleShowQuery = (message: any) => {
    setSelectedMessage(message);
    setShowQuery(true);
  };

  const handleShowChart = (message: any) => {
    setSelectedMessage(message);
    setShowChart(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!currentConversation) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Conversation not found</h2>
        <p className="text-gray-600 mb-6">The conversation you're looking for doesn't exist or has been deleted.</p>
        <button
          onClick={() => navigate('/')}
          className="btn-primary"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{currentConversation.title}</h1>
            <p className="text-sm text-gray-500 capitalize">
              {currentConversation.type} • {currentConversation.messages.length} messages
            </p>
          </div>
          <button
            onClick={handleDeleteConversation}
            className="text-red-600 hover:text-red-700 p-2"
            title="Delete conversation"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Data Preview Section */}
      {currentConversation.dataPreview && (
        <div className="flex-shrink-0 bg-gray-50 border-b border-gray-200 px-6 py-4">
          <DataPreview 
            data={currentConversation.dataPreview} 
            type={currentConversation.type}
            title="Your Data"
          />
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {currentConversation.messages.length === 0 ? (
          <div className="text-center py-12">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No messages yet</h3>
            <p className="mt-1 text-sm text-gray-500 mb-6">
              Start a conversation by asking a question about your data.
            </p>
            
            {/* Example prompts */}
            <div className="max-w-2xl mx-auto">
              <p className="text-sm font-medium text-gray-700 mb-4">Try asking:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  onClick={() => setMessage("How many records are in my dataset?")}
                  className="text-left p-3 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <p className="text-sm text-blue-800">"How many records are in my dataset?"</p>
                </button>
                <button
                  onClick={() => setMessage("Show me a summary of my data")}
                  className="text-left p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                >
                  <p className="text-sm text-green-800">"Show me a summary of my data"</p>
                </button>
                <button
                  onClick={() => setMessage("What columns are available?")}
                  className="text-left p-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
                >
                  <p className="text-sm text-purple-800">"What columns are available?"</p>
                </button>
                <button
                  onClick={() => setMessage("Create a chart of my data")}
                  className="text-left p-3 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors"
                >
                  <p className="text-sm text-orange-800">"Create a chart of my data"</p>
                </button>
              </div>
            </div>
          </div>
        ) : (
          currentConversation.messages.map((msg, index) => (
            <ChatMessage
              key={index}
              message={msg}
              onShowQuery={handleShowQuery}
              onShowChart={handleShowChart}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 bg-white border-t border-gray-200 px-6 py-4">
        <form onSubmit={handleSendMessage} className="flex space-x-4">
          <div className="flex-1">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask a question about your data..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={sending}
            />
          </div>
          <button
            type="submit"
            disabled={!message.trim() || sending}
            className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
            <span>{sending ? 'Sending...' : 'Send'}</span>
          </button>
        </form>
      </div>

      {/* Query Modal */}
      {showQuery && selectedMessage && (
        <QueryDisplay
          message={selectedMessage}
          onClose={() => {
            setShowQuery(false);
            setSelectedMessage(null);
          }}
        />
      )}

      {/* Chart Modal */}
      {showChart && selectedMessage && (
        <ChartDisplay
          message={selectedMessage}
          onClose={() => {
            setShowChart(false);
            setSelectedMessage(null);
          }}
        />
      )}
    </div>
  );
};

export default Conversation;
