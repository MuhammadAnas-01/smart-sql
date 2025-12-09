import React, { useState } from 'react';
import { XMarkIcon, ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline';

interface QueryDisplayProps {
  message: any;
  onClose: () => void;
}

const QueryDisplay: React.FC<QueryDisplayProps> = ({ message, onClose }) => {
  const [copied, setCopied] = useState(false);
  const sqlQuery = message.metadata?.sqlQuery || '';

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(sqlQuery);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Generated SQL Query</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Query */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              SQL Query
            </label>
            <div className="relative">
              <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{sqlQuery}</code>
              </pre>
              <button
                onClick={copyToClipboard}
                className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 rounded text-white"
                title="Copy query"
              >
                {copied ? (
                  <CheckIcon className="h-4 w-4" />
                ) : (
                  <ClipboardDocumentIcon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Explanation */}
          {message.metadata?.explanation && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Explanation
              </label>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">{message.metadata.explanation}</p>
              </div>
            </div>
          )}

          {/* Query Results */}
          {message.metadata?.queryResults && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Query Results
              </label>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-green-800">
                    Found {message.metadata.queryResults.count} matching records
                  </p>
                </div>
                {message.metadata.queryResults.sampleData && message.metadata.queryResults.sampleData.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-green-700 mb-2">Sample Results:</p>
                    <pre className="bg-white border border-green-200 rounded p-2 text-xs overflow-x-auto">
                      {JSON.stringify(message.metadata.queryResults.sampleData.slice(0, 3), null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Execution info */}
          {message.metadata?.executionTime && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="font-medium text-gray-700">Execution Time</div>
                <div className="text-gray-600">{message.metadata.executionTime}ms</div>
              </div>
              {message.metadata?.resultCount && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="font-medium text-gray-700">Results</div>
                  <div className="text-gray-600">{message.metadata.resultCount} rows</div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="btn-primary"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default QueryDisplay;
