import React from 'react';
import { Message } from '../types';
import { 
  UserIcon, 
  SparklesIcon, 
  CodeBracketIcon, 
  ChartBarIcon,
  ClipboardDocumentIcon
} from '@heroicons/react/24/outline';
import { formatDistanceToNow } from 'date-fns';

interface ChatMessageProps {
  message: Message;
  onShowQuery: (message: Message) => void;
  onShowChart: (message: Message) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onShowQuery, onShowChart }) => {
  const isUser = message.role === 'user';
  const hasQuery = message.metadata?.sqlQuery;
  const hasChart = message.metadata?.chartConfig;
  const hasResults = message.metadata?.queryResults;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Format markdown-style text to structured HTML
  const formatMessage = (text: string) => {
    if (!text) return null;
    
    const lines = text.split('\n');
    const elements: React.ReactElement[] = [];
    let currentList: string[] = [];
    let inCodeBlock = false;
    let codeBlockContent: string[] = [];
    let key = 0;

    const flushList = () => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={key++} className="list-disc list-inside space-y-1 my-2 ml-4">
            {currentList.map((item, idx) => {
              // Handle bold text in list items
              if (item.includes('**')) {
                const parts = item.split(/(\*\*[^*]+\*\*)/g);
                return (
                  <li key={idx} className="text-sm">
                    {parts.map((part, partIdx) => {
                      if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={partIdx} className="font-semibold">{part.slice(2, -2)}</strong>;
                      }
                      return <span key={partIdx}>{part}</span>;
                    })}
                  </li>
                );
              }
              return <li key={idx} className="text-sm">{item.trim()}</li>;
            })}
          </ul>
        );
        currentList = [];
      }
    };

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      // Handle code blocks
      if (trimmedLine.startsWith('```')) {
        if (inCodeBlock) {
          flushList();
          elements.push(
            <pre key={key++} className="bg-gray-100 p-3 rounded-lg overflow-x-auto my-2 text-xs">
              <code>{codeBlockContent.join('\n')}</code>
            </pre>
          );
          codeBlockContent = [];
          inCodeBlock = false;
        } else {
          flushList();
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        return;
      }

      // Handle headers (##)
      if (trimmedLine.startsWith('## ')) {
        flushList();
        const headerText = trimmedLine.replace(/^##\s+/, '');
        elements.push(
          <h3 key={key++} className="text-lg font-semibold text-gray-900 mt-4 mb-2">
            {headerText}
          </h3>
        );
        return;
      }

      // Handle subheaders (###)
      if (trimmedLine.startsWith('### ')) {
        flushList();
        const headerText = trimmedLine.replace(/^###\s+/, '');
        elements.push(
          <h4 key={key++} className="text-base font-semibold text-gray-800 mt-3 mb-2">
            {headerText}
          </h4>
        );
        return;
      }

      // Handle bold text (**text**)
      if (trimmedLine.includes('**')) {
        flushList();
        const parts = trimmedLine.split(/(\*\*[^*]+\*\*)/g);
        elements.push(
          <p key={key++} className="my-2 text-sm">
            {parts.map((part, idx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={idx} className="font-semibold">{part.slice(2, -2)}</strong>;
              }
              return <span key={idx}>{part}</span>;
            })}
          </p>
        );
        return;
      }

      // Handle bullet points (-)
      if (trimmedLine.startsWith('- ')) {
        const item = trimmedLine.replace(/^-\s+/, '');
        currentList.push(item);
        return;
      }

      // Handle regular paragraphs
      if (trimmedLine) {
        flushList();
        // Check for bold text in paragraph
        if (trimmedLine.includes('**')) {
          const parts = trimmedLine.split(/(\*\*[^*]+\*\*)/g);
          elements.push(
            <p key={key++} className="my-2 text-sm">
              {parts.map((part, idx) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                  return <strong key={idx} className="font-semibold">{part.slice(2, -2)}</strong>;
                }
                return <span key={idx}>{part}</span>;
              })}
            </p>
          );
        } else {
          elements.push(
            <p key={key++} className="my-2 text-sm">{trimmedLine}</p>
          );
        }
      } else if (index < lines.length - 1) {
        // Empty line - flush list and add spacing
        flushList();
        elements.push(<br key={key++} />);
      }
    });

    flushList();
    
    // If no elements were created, return the original text
    if (elements.length === 0) {
      return <div className="whitespace-pre-wrap text-sm">{text}</div>;
    }

    return <div className="space-y-1">{elements}</div>;
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-3xl ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 ${isUser ? 'ml-3' : 'mr-3'}`}>
          <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
            isUser 
              ? 'bg-primary-600 text-white' 
              : 'bg-gray-100 text-gray-600'
          }`}>
            {isUser ? (
              <UserIcon className="h-5 w-5" />
            ) : (
              <SparklesIcon className="h-5 w-5" />
            )}
          </div>
        </div>

        {/* Message content */}
        <div className={`flex-1 ${isUser ? 'text-right' : 'text-left'}`}>
          <div className={`inline-block px-4 py-3 rounded-lg ${
            isUser
              ? 'bg-primary-600 text-white'
              : 'bg-white border border-gray-200 text-gray-900'
          }`}>
            {isUser ? (
              <div className="whitespace-pre-wrap text-sm">{message.content}</div>
            ) : (
              <div className="prose prose-sm max-w-none">
                {formatMessage(message.content)}
              </div>
            )}
            
            {/* Action buttons for assistant messages */}
            {!isUser && (hasQuery || hasChart) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {hasQuery && (
                  <button
                    onClick={() => onShowQuery(message)}
                    className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
                  >
                    <CodeBracketIcon className="h-3 w-3 mr-1" />
                    Show Query
                  </button>
                )}
                {hasChart && (
                  <button
                    onClick={() => onShowChart(message)}
                    className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
                  >
                    <ChartBarIcon className="h-3 w-3 mr-1" />
                    Show Chart
                  </button>
                )}
                <button
                  onClick={() => copyToClipboard(message.content)}
                  className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  <ClipboardDocumentIcon className="h-3 w-3 mr-1" />
                  Copy
                </button>
              </div>
            )}
          </div>
          
          {/* Timestamp */}
          <div className={`mt-1 text-xs text-gray-500 ${isUser ? 'text-right' : 'text-left'}`}>
            {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
