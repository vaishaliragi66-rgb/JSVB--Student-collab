import React from 'react';
import { FolderOpen } from 'lucide-react';

export const Documents = () => {
  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Document Storage</h1>
        <p className="text-gray-600 mt-1">Upload and share study materials with your workspace</p>
      </div>

      <div className="text-center py-12 bg-gray-50 rounded-xl">
        <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600">No documents uploaded yet</p>
        <p className="text-sm text-gray-500 mt-1">Upload notes, textbooks, and resources to share with peers</p>
      </div>
    </div>
  );
};
