import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, FolderOpen, Users } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';

export const Workspaces = () => {
  const { currentUser, workspaces, users, createWorkspace, joinWorkspace } = useApp();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    members: [] as string[],
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    createWorkspace({
      ...formData,
      createdBy: currentUser.id,
      members: [currentUser.id, ...formData.members],
      assignments: [],
      quizzes: [],
      documents: [],
      createdAt: new Date(),
    });

    setShowCreateForm(false);
    setFormData({ name: '', description: '', members: [] });
    toast.success('Workspace created!');
  };

  const myWorkspaces = workspaces.filter(w => w.members.includes(currentUser?.id || ''));

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workspaces</h1>
          <p className="text-gray-600 mt-1">Create and manage study groups</p>
        </div>
        {currentUser && currentUser.level >= 10 && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-purple-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Workspace
          </button>
        )}
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full">
            <h2 className="text-xl font-bold mb-4">Create Workspace</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700">
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {myWorkspaces.map((workspace) => {
          const creator = users.find(u => u.id === workspace.createdBy);
          return (
            <div key={workspace.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <FolderOpen className="w-6 h-6 text-purple-600" />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{workspace.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{workspace.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                <Users className="w-4 h-4" />
                <span>{workspace.members.length} members</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-sm text-center">
                <div className="bg-blue-50 rounded p-2">
                  <p className="font-bold text-blue-700">{workspace.assignments.length}</p>
                  <p className="text-xs text-gray-600">Assignments</p>
                </div>
                <div className="bg-green-50 rounded p-2">
                  <p className="font-bold text-green-700">{workspace.quizzes.length}</p>
                  <p className="text-xs text-gray-600">Quizzes</p>
                </div>
                <div className="bg-purple-50 rounded p-2">
                  <p className="font-bold text-purple-700">{workspace.documents.length}</p>
                  <p className="text-xs text-gray-600">Docs</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {myWorkspaces.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No workspaces yet</p>
          <p className="text-sm text-gray-500 mt-1">
            {currentUser && currentUser.level >= 10
              ? 'Create a workspace to get started'
              : `Reach level 10 to create workspaces (Currently level ${currentUser?.level})`}
          </p>
        </div>
      )}
    </div>
  );
};
