import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useConversation } from '../contexts/ConversationContext';
import { 
  DocumentArrowUpIcon, 
  TableCellsIcon, 
  ServerIcon, 
  // DatabaseIcon,
  ChartBarIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import ConversationModal from '../components/ConversationModal';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { conversations } = useConversation();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const conversationTypes = [
    {
      id: 'json',
      name: 'Upload JSON',
      description: 'Upload a JSON file to start analyzing your data',
      icon: DocumentArrowUpIcon,
      color: 'bg-blue-500',
      hoverColor: 'hover:bg-blue-600'
    },
    {
      id: 'csv',
      name: 'Upload CSV',
      description: 'Upload a CSV file to start analyzing your data',
      icon: TableCellsIcon,
      color: 'bg-green-500',
      hoverColor: 'hover:bg-green-600'
    },
    {
      id: 'mongodb',
      name: 'Connect MongoDB',
      description: 'Connect to your MongoDB database',
      icon: ServerIcon,
      color: 'bg-yellow-500',
      hoverColor: 'hover:bg-yellow-600'
    },
    {
      id: 'postgresql',
      name: 'Connect PostgreSQL',
      description: 'Connect to your PostgreSQL database',
      icon: ServerIcon,
      color: 'bg-purple-500',
      hoverColor: 'hover:bg-purple-600'
    }
  ];

  const handleStartConversation = (type: string) => {
    setSelectedType(type);
    setShowModal(true);
  };

  const recentConversations = conversations.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="mt-2 text-primary-100">
              Ready to explore your data with AI-powered SQL queries?
            </p>
          </div>
          <div className="hidden md:block">
            <SparklesIcon className="h-16 w-16 text-primary-200" />
          </div>
        </div>
      </div>

      {/* Create Conversation Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Conversation</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {conversationTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => handleStartConversation(type.id)}
              className={`${type.color} ${type.hoverColor} text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105`}
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <type.icon className="h-12 w-12" />
                <div>
                  <h3 className="text-lg font-semibold">{type.name}</h3>
                  <p className="text-sm opacity-90 mt-2">{type.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Conversations */}
      {recentConversations.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Recent Conversations</h2>
           
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentConversations.map((conversation) => (
              <div
                key={conversation._id}
                onClick={() => navigate(`/conversation/${conversation._id}`)}
                className="card hover:shadow-lg transition-shadow duration-200 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${
                      conversation.type === 'json' ? 'bg-blue-100 text-blue-600' :
                      conversation.type === 'csv' ? 'bg-green-100 text-green-600' :
                      conversation.type === 'mongodb' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-purple-100 text-purple-600'
                    }`}>
                      {conversation.type === 'json' && <DocumentArrowUpIcon className="h-5 w-5" />}
                      {conversation.type === 'csv' && <TableCellsIcon className="h-5 w-5" />}
                      {conversation.type === 'mongodb' && <ServerIcon className="h-5 w-5" />}
                      {conversation.type === 'postgresql' && <ServerIcon className="h-5 w-5" />}
                    </div>
                    <span className="text-sm font-medium text-gray-500 capitalize">
                      {conversation.type}
                    </span>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {conversation.title}
                </h3>
                <p className="text-sm text-gray-500">
                  {conversation?.messages?.length} messages
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Features Section */}
      <div className="bg-gray-50 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Why Choose Smart SQL?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <SparklesIcon className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Analysis</h3>
            <p className="text-gray-600">
              Ask questions in plain English and get intelligent insights from your data with advanced AI.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <ChartBarIcon className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Visualizations</h3>
            <p className="text-gray-600">
              Automatically generate beautiful charts and graphs from your query results.
            </p>
          </div>
          <div className="text-center">
            <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <TableCellsIcon className="h-8 w-8 text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Multiple Data Sources</h3>
            <p className="text-gray-600">
              Connect to databases or upload CSV/JSON files - we support all your data sources.
            </p>
          </div>
        </div>
      </div>

      {/* Example Queries Section */}
      <div className="bg-white rounded-xl p-8 border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Example Questions You Can Ask
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Data Analysis</h3>
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">"How many records are in my dataset?"</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-800">"What are the top 10 values in the sales column?"</p>
              </div>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-sm text-purple-800">"Show me the average age by department"</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Visualizations</h3>
            <div className="space-y-3">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p className="text-sm text-orange-800">"Create a bar chart of sales by region"</p>
              </div>
              <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
                <p className="text-sm text-pink-800">"Show me a line graph of revenue over time"</p>
              </div>
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <p className="text-sm text-indigo-800">"Visualize the distribution of customer ages"</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Conversation Modal */}
      {showModal && selectedType && (
        <ConversationModal
          type={selectedType}
          onClose={() => {
            setShowModal(false);
            setSelectedType(null);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;
