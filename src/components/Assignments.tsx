import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, FileText, Upload, CheckCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner@2.0.3';

export const Assignments = () => {
  const { currentUser, assignments, workspaces, users, addAssignment, submitAssignment } = useApp();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    workspaceId: '',
    dueDate: '',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const points = formData.difficulty === 'easy' ? 10 : formData.difficulty === 'medium' ? 30 : 50;

    addAssignment({
      ...formData,
      points,
      createdBy: currentUser.id,
      dueDate: new Date(formData.dueDate),
      submissions: [],
      createdAt: new Date(),
    });

    setShowCreateForm(false);
    setFormData({
      title: '',
      description: '',
      difficulty: 'medium',
      workspaceId: '',
      dueDate: '',
    });
    toast.success('Assignment created successfully!');
  };

  const handleSubmit = (assignmentId: string) => {
    submitAssignment(assignmentId);
    toast.success('Assignment submitted! Points added to your account.');
  };

  const myAssignments = assignments.filter(a => {
    const workspace = workspaces.find(w => w.id === a.workspaceId);
    return workspace?.members.includes(currentUser?.id || '');
  });

  const pending = myAssignments.filter(
    a => !a.submissions.some(s => s.userId === currentUser?.id && s.status === 'completed')
  );

  const completed = myAssignments.filter(
    a => a.submissions.some(s => s.userId === currentUser?.id && s.status === 'completed')
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assignments</h1>
          <p className="text-gray-600 mt-1">Complete assignments to earn points and progress</p>
        </div>
        {currentUser && currentUser.level >= 5 && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-purple-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Assignment
          </button>
        )}
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full">
            <h2 className="text-xl font-bold mb-4">Create New Assignment</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty *</label>
                <select
                  required
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="easy">Easy (10 pts)</option>
                  <option value="medium">Medium (30 pts)</option>
                  <option value="hard">Hard (50 pts)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Workspace *</label>
                <select
                  required
                  value={formData.workspaceId}
                  onChange={(e) => setFormData({ ...formData, workspaceId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select a workspace</option>
                  {workspaces.filter(w => w.members.includes(currentUser?.id || '')).map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date *</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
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

      {/* Pending Assignments */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Pending ({pending.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pending.map((assignment) => {
            const workspace = workspaces.find(w => w.id === assignment.workspaceId);
            const creator = users.find(u => u.id === assignment.createdBy);
            const submissionRate = (assignment.submissions.filter(s => s.status === 'completed').length / workspace!.members.length) * 100;

            return (
              <div key={assignment.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{assignment.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{assignment.description}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    assignment.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                    assignment.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {assignment.points} pts
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Due: {format(new Date(assignment.dueDate), 'MMM dd, yyyy · h:mm a')}
                  </p>
                  <p>Workspace: {workspace?.name}</p>
                  <p>Created by: {creator?.username}</p>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">Group Progress</span>
                    <span className="text-gray-900 font-medium">
                      {assignment.submissions.filter(s => s.status === 'completed').length} / {workspace?.members.length}
                    </span>
                  </div>
                  <div className="bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full transition-all" style={{ width: `${submissionRate}%` }} />
                  </div>
                </div>

                <button
                  onClick={() => handleSubmit(assignment.id)}
                  className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Submit Assignment
                </button>
              </div>
            );
          })}
        </div>
        {pending.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">All caught up! No pending assignments</p>
          </div>
        )}
      </div>

      {/* Completed */}
      {completed.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Completed ({completed.length})</h2>
          <div className="space-y-3">
            {completed.map((assignment) => {
              const workspace = workspaces.find(w => w.id === assignment.workspaceId);
              return (
                <div key={assignment.id} className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <div>
                        <h3 className="font-medium text-gray-900">{assignment.title}</h3>
                        <p className="text-sm text-gray-600">{workspace?.name}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-green-600 text-white text-sm rounded">
                      +{assignment.points} pts
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
