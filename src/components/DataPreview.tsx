import React from 'react';
import { TableCellsIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

interface DataPreviewProps {
  data: any[];
  type: string;
  title?: string;
}

const DataPreview: React.FC<DataPreviewProps> = ({ data, type, title }) => {
  if (!data) {
    return (
      <div className="text-center py-8">
        <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-500">No data preview available</p>
      </div>
    );
  }

  // Handle different data types
  let sampleData: any[] = [];
  let columns: string[] = [];
  let totalRecords = 0;

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return (
        <div className="text-center py-8">
          <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm text-gray-500">No data preview available</p>
        </div>
      );
    }

    // Check if it's MongoDB collection metadata or actual data
    if (data[0] && typeof data[0] === 'object' && 'collection' in data[0]) {
      // MongoDB collection metadata
      return (
        <div className="space-y-4">
          {title && (
            <div className="flex items-center space-x-2">
              <TableCellsIcon className="h-5 w-5 text-gray-500" />
              <h3 className="text-lg font-medium text-gray-900">{title}</h3>
            </div>
          )}
          
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-700">
                Database Collections ({data.length} collections)
              </p>
              <span className="text-xs text-gray-500 uppercase">{type}</span>
            </div>
            
            <div className="space-y-3">
              {data.map((collection, index) => (
                <div key={index} className="bg-white p-3 rounded border">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">{collection.collection}</h4>
                    <span className="text-sm text-gray-500">{collection.count} documents</span>
                  </div>
                  <div className="mt-2">
                    <p className="text-sm text-gray-600">Fields: {collection.fields.join(', ')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    } else {
      // Regular data array
      sampleData = data.slice(0, 5);
      columns = Object.keys(sampleData[0] || {});
      totalRecords = data.length;
    }
  } else {
    return (
      <div className="text-center py-8">
        <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-2 text-sm text-gray-500">Invalid data format</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {title && (
        <div className="flex items-center space-x-2">
          <TableCellsIcon className="h-5 w-5 text-gray-500" />
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        </div>
      )}
      
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-gray-700">
            Data Preview ({totalRecords} total records)
          </p>
          <span className="text-xs text-gray-500 uppercase">{type}</span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column}
                    className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sampleData.map((row, index) => (
                <tr key={index}>
                  {columns.map((column) => (
                    <td
                      key={column}
                      className="px-3 py-2 text-sm text-gray-900 max-w-xs truncate"
                      title={String(row[column])}
                    >
                      {String(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {totalRecords > 5 && (
          <p className="mt-2 text-xs text-gray-500 text-center">
            Showing first 5 rows of {totalRecords} total records
          </p>
        )}
      </div>
    </div>
  );
};

export default DataPreview;
