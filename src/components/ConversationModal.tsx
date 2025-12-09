import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConversation } from '../contexts/ConversationContext';
import { databaseAPI } from '../utils/api';
import { 
  XMarkIcon, 
  DocumentArrowUpIcon, 
  TableCellsIcon, 
  ServerIcon, 
  // DatabaseIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

interface ConversationModalProps {
  type?: string;
  onClose: () => void;
}

const ConversationModal: React.FC<ConversationModalProps> = ({ type, onClose }) => {
  const [selectedType, setSelectedType] = useState(type || '');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'type' | 'config' | 'success'>('type');
  const [connectionConfig, setConnectionConfig] = useState<any>({});
  const [testResult, setTestResult] = useState<any>(null);
  const [useAtlasConnection, setUseAtlasConnection] = useState(false);
  const [atlasConnectionString, setAtlasConnectionString] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { createConversation, uploadFile } = useConversation();
  const navigate = useNavigate();

  const conversationTypes = [
    {
      id: 'json',
      name: 'Upload JSON',
      description: 'Upload a JSON file to start analyzing your data',
      icon: DocumentArrowUpIcon,
      color: 'bg-blue-500',
    },
    {
      id: 'csv',
      name: 'Upload CSV',
      description: 'Upload a CSV file to start analyzing your data',
      icon: TableCellsIcon,
      color: 'bg-green-500',
    },
    {
      id: 'mongodb',
      name: 'Connect MongoDB',
      description: 'Connect to your MongoDB database',
      icon: ServerIcon,
      color: 'bg-yellow-500',
    },
    {
      id: 'postgresql',
      name: 'Connect PostgreSQL',
      description: 'Connect to your PostgreSQL database',
      icon: ServerIcon,
      color: 'bg-purple-500',
    }
  ];

  const handleTypeSelect = (typeId: string) => {
    setSelectedType(typeId);
    setTitle('');
    setConnectionConfig({});
    setUseAtlasConnection(false);
    setAtlasConnectionString('');
    setError('');
  };

  // Parse MongoDB Atlas connection string
  const parseAtlasConnectionString = (connectionString: string) => {
    try {
      // Example: mongodb+srv://usmannajeebmalik:5DH8cxdkYqBlQSpb@cluster0.igqei9n.mongodb.net/SmartSql
      const url = new URL(connectionString);
      
      const config = {
        host: url.hostname,
        port: url.port || 27017,
        database: url.pathname.substring(1), // Remove leading slash
        username: url.username,
        password: url.password,
        ssl: url.protocol === 'mongodb+srv:'
      };
      
      return config;
    } catch (error) {
      throw new Error('Invalid MongoDB Atlas connection string format');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!title.trim()) {
      setTitle(file.name.split('.')[0]);
    }

    try {
      setLoading(true);
      setError('');
      
      const conversation = await uploadFile(file, title || file.name.split('.')[0], selectedType);
      setStep('success');
      
      setTimeout(() => {
        onClose();
        navigate(`/conversation/${conversation._id}`);
      }, 1500);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDatabaseConnection = async () => {
    if (!title.trim()) {
      setError('Please enter a conversation title');
      return;
    }

    try {
      setLoading(true);
      setError('');

      let finalConnectionConfig = connectionConfig;

      // Parse Atlas connection string if using Atlas
      if (selectedType === 'mongodb' && useAtlasConnection) {
        if (!atlasConnectionString.trim()) {
          throw new Error('Please enter a MongoDB Atlas connection string');
        }
        // Send the full connection string in the host field for Atlas connections
        finalConnectionConfig = {
          host: atlasConnectionString,
          port: 27017,
          database: 'SmartSql', // Extract database name from connection string
          username: '',
          password: ''
        };
        console.log('Sending Atlas connection config:', {
          host: atlasConnectionString.substring(0, 30) + '...',
          port: 27017,
          database: 'SmartSql',
          fullHost: atlasConnectionString,
          hostLength: atlasConnectionString.length
        });
      }

      // Test connection first
      const testEndpoint = selectedType === 'mongodb' 
        ? databaseAPI.testMongoDB 
        : databaseAPI.testPostgres;
      
      const testResponse = await testEndpoint(finalConnectionConfig);
      
      if (!testResponse.data.success) {
        throw new Error(testResponse.data.message);
      }

      setTestResult(testResponse.data);
      setStep('success');

      // Create conversation
      const conversation = await createConversation(title, selectedType, finalConnectionConfig);
      
      setTimeout(() => {
        onClose();
        navigate(`/conversation/${conversation._id}`);
      }, 1500);
    } catch (error: any) {
      const errorData = error.response?.data;
      if (errorData?.suggestions) {
        const errorMessage = `${errorData.message}\n\nSuggestions:\n${errorData.suggestions.map((s: string) => `• ${s}`).join('\n')}`;
        setError(errorMessage);
      } else {
        setError(errorData?.message || error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const renderTypeSelection = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Choose your data source</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {conversationTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => handleTypeSelect(type.id)}
            className={`p-4 rounded-lg border-2 transition-all ${
              selectedType === type.id
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${type.color} text-white`}>
                <type.icon className="h-6 w-6" />
              </div>
              <div className="text-left">
                <h4 className="font-medium text-gray-900">{type.name}</h4>
                <p className="text-sm text-gray-500">{type.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderFileUpload = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Upload your file</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Conversation Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input-field"
          placeholder="Enter a title for this conversation"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload {selectedType.toUpperCase()} File
        </label>
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm text-gray-600">
            Click to upload or drag and drop
          </p>
          <p className="text-xs text-gray-500">
            {selectedType === 'json' ? 'JSON files only' : 'CSV files only'}
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={selectedType === 'json' ? '.json' : '.csv'}
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>
    </div>
  );

  const renderDatabaseConfig = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">
        Connect to {selectedType === 'mongodb' ? 'MongoDB' : 'PostgreSQL'}
      </h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Conversation Title
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input-field"
          placeholder="Enter a title for this conversation"
        />
      </div>

      {selectedType === 'mongodb' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="useAtlas"
              checked={useAtlasConnection}
              onChange={(e) => {
                setUseAtlasConnection(e.target.checked);
                if (e.target.checked) {
                  setConnectionConfig({});
                } else {
                  setAtlasConnectionString('');
                }
              }}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="useAtlas" className="ml-2 block text-sm font-medium text-blue-900">
              Use MongoDB Atlas Connection String
            </label>
          </div>
          <p className="mt-1 text-xs text-blue-700">
            Check this if you want to connect using a MongoDB Atlas connection string
          </p>
        </div>
      )}

      {selectedType === 'mongodb' && useAtlasConnection ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            MongoDB Atlas Connection String
          </label>
          <input
            type="text"
            value={atlasConnectionString}
            onChange={(e) => setAtlasConnectionString(e.target.value)}
            className="input-field"
            placeholder="mongodb+srv://username:password@cluster.mongodb.net/database"
          />
          <p className="mt-1 text-xs text-gray-500">
            Example: mongodb+srv://usmannajeebmalik:5DH8cxdkYqBlQSpb@cluster0.igqei9n.mongodb.net/SmartSql
          </p>
        </div>
      ) : (
        <>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Host
          </label>
          <input
            type="text"
            value={connectionConfig.host || ''}
            onChange={(e) => setConnectionConfig({...connectionConfig, host: e.target.value})}
            className="input-field"
            placeholder="localhost"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Port
          </label>
          <input
            type="number"
            value={connectionConfig.port || ''}
            onChange={(e) => setConnectionConfig({...connectionConfig, port: parseInt(e.target.value)})}
            className="input-field"
            placeholder={selectedType === 'mongodb' ? '27017' : '5432'}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Database Name
        </label>
        <input
          type="text"
          value={connectionConfig.database || ''}
          onChange={(e) => setConnectionConfig({...connectionConfig, database: e.target.value})}
          className="input-field"
          placeholder="Enter database name"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Username
          </label>
          <input
            type="text"
            value={connectionConfig.username || ''}
            onChange={(e) => setConnectionConfig({...connectionConfig, username: e.target.value})}
            className="input-field"
            placeholder="Enter username"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <input
            type="password"
            value={connectionConfig.password || ''}
            onChange={(e) => setConnectionConfig({...connectionConfig, password: e.target.value})}
            className="input-field"
            placeholder="Enter password"
          />
        </div>
      </div>

      {selectedType === 'postgresql' && (
        <div className="flex items-center">
          <input
            type="checkbox"
            id="ssl"
            checked={connectionConfig.ssl || false}
            onChange={(e) => setConnectionConfig({...connectionConfig, ssl: e.target.checked})}
            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
          />
          <label htmlFor="ssl" className="ml-2 block text-sm text-gray-900">
            Use SSL connection
          </label>
        </div>
      )}
        </>
      )}
    </div>
  );

  const renderSuccess = () => (
    <div className="text-center space-y-4">
      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
        <CheckIcon className="h-6 w-6 text-green-600" />
      </div>
      <h3 className="text-lg font-medium text-gray-900">Connection Successful!</h3>
      <p className="text-sm text-gray-500">
        Your conversation is being created...
      </p>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {step === 'type' && 'Start New Conversation'}
            {step === 'config' && 'Configure Connection'}
            {step === 'success' && 'Success!'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
            <div className="whitespace-pre-line text-sm">
              {error}
            </div>
          </div>
        )}

        {step === 'type' && renderTypeSelection()}
        {step === 'config' && selectedType && (
          <>
            {(selectedType === 'json' || selectedType === 'csv') && renderFileUpload()}
            {(selectedType === 'mongodb' || selectedType === 'postgresql') && renderDatabaseConfig()}
          </>
        )}
        {step === 'success' && renderSuccess()}

        {step === 'type' && selectedType && (
          <div className="mt-6 flex justify-end">
            <button
              onClick={() => setStep('config')}
              className="btn-primary"
            >
              Continue
            </button>
          </div>
        )}

        {step === 'config' && selectedType && (
          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={() => setStep('type')}
              className="btn-secondary"
            >
              Back
            </button>
            {(selectedType === 'mongodb' || selectedType === 'postgresql') && (
              <button
                onClick={handleDatabaseConnection}
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Connecting...' : 'Connect & Create'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConversationModal;
