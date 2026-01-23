import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, FileText, Upload, CheckCircle, Clock, AlertCircle, XCircle, Calendar, Paperclip, ExternalLink, Link2, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';

type TabType = 'all' | 'pending' | 'completed' | 'overdue';

export const Assignments = () => {
  const { currentUser, assignments, workspaces, users, addAssignment, submitAssignment, loading } = useApp();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    workspaceId: '',
    dueDate: '',
    googleAssignmentUrl: '',
    attachmentUrl: '',
    attachmentName: '',
  });

  useEffect(() => {
    const channel = supabase
      .channel('assignments')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assignments' }, () => {})
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const points = formData.difficulty === 'easy' ? 10 : formData.difficulty === 'medium' ? 30 : 50;

      await addAssignment({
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
        googleAssignmentUrl: '',
        attachmentUrl: '',
        attachmentName: '',
      });
      toast.success('Assignment created successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create assignment');
    }
  };

  const handleSubmit = async (assignmentId: string) => {
    setSubmitting(true);
    try {
      await submitAssignment(assignmentId, submissionUrl || undefined);
      toast.success('Assignment submitted! Points added to your account.');
      setShowSubmitModal(false);
      setSubmissionUrl('');
      setSelectedAssignment(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const openSubmitModal = (assignment: any) => {
    setSelectedAssignment(assignment);
    setShowSubmitModal(true);
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading assignments...</p>
        </div>
      </div>
    );
  }

  const myAssignments = assignments.filter(a => {
    const workspace = workspaces.find(w => w.id === a.workspaceId);
    return workspace?.members.includes(currentUser?.id || '');
  });

  const now = new Date();
  const pending = myAssignments.filter(
    a => !a.submissions.some(s => s.userId === currentUser?.id && s.status === 'completed') &&
    new Date(a.dueDate) > now
  );

  const completed = myAssignments.filter(
    a => a.submissions.some(s => s.userId === currentUser?.id && s.status === 'completed')
  );

  const overdue = myAssignments.filter(
    a => !a.submissions.some(s => s.userId === currentUser?.id && s.status === 'completed') &&
    new Date(a.dueDate) <= now
  );
  // Filter assignments based on active tab
  let filteredAssignments = myAssignments;
  if (activeTab === 'pending') filteredAssignments = pending;
  if (activeTab === 'completed') filteredAssignments = completed;
  if (activeTab === 'overdue') filteredAssignments = overdue;

  const AssignmentCard = ({ assignment }: { assignment: any }) => {
    const workspace = workspaces.find(w => w.id === assignment.workspaceId);
    const submissionRate = workspace?.members.length 
      ? (assignment.submissions.filter((s: any) => s.status === 'completed').length / workspace.members.length) * 100 
      : 0;
    const isCompleted = assignment.submissions.some((s: any) => s.userId === currentUser?.id && s.status === 'completed');
    const isOverdue = new Date(assignment.dueDate) <= now && !isCompleted;
    const mySubmission = assignment.submissions.find((s: any) => s.userId === currentUser?.id);
    const submittedCount = assignment.submissions.filter((s: any) => s.status === 'completed').length;
    const totalMembers = workspace?.members.length || 0;
    const daysUntilDue = Math.ceil((new Date(assignment.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    // Validate Google URL
    const isValidGoogleUrl = (url: string) => {
      if (!url) return false;
      return url.includes('docs.google.com') || url.includes('drive.google.com') || url.includes('forms.google.com');
    };

    const getStatusBadge = () => {
      if (isCompleted) {
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
            <CheckCircle className="w-3 h-3" />
            Completed
          </span>
        );
      }
      if (isOverdue) {
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
            <AlertCircle className="w-3 h-3" />
            Overdue
          </span>
        );
      }
      if (daysUntilDue <= 3 && daysUntilDue > 0) {
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full">
            <Clock className="w-3 h-3" />
            Due Soon
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
          <Clock className="w-3 h-3" />
          Pending
        </span>
      );
    };

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 hover:border-indigo-300 hover:shadow-md transition-all h-full flex flex-col">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-gray-400" />
              <h3 className="text-lg font-bold text-gray-900">{assignment.title}</h3>
            </div>
            <p className="text-sm text-gray-600 font-medium">{workspace?.name || 'Unknown Workspace'}</p>
          </div>
          <div className="ml-4">
            {getStatusBadge()}
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-700 mb-4 flex-1">{assignment.description}</p>

        {/* Google Assignment Link */}
        {assignment.googleAssignmentUrl && isValidGoogleUrl(assignment.googleAssignmentUrl) && (
          <a
            href={assignment.googleAssignmentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 mb-4 font-medium group"
          >
            <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            View Assignment
            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        )}

        {/* Attachment Link */}
        {assignment.attachmentUrl && (
          <a
            href={assignment.attachmentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 mb-4 font-medium"
          >
            <Paperclip className="w-4 h-4" />
            <span>{assignment.attachmentName || 'View Details'}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}

        {/* My Submission Link */}
        {mySubmission?.file_url && (
          <a
            href={mySubmission.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-700 mb-4 font-medium"
          >
            <Link2 className="w-4 h-4" />
            <span>View Your Submission</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}

        {/* Meta Info */}
        <div className="flex items-center justify-between text-sm mb-4 py-3 border-t border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-gray-600">
              <Calendar className="w-4 h-4" />
              <span className={isOverdue ? 'text-red-600 font-semibold' : ''}>
                {format(new Date(assignment.dueDate), 'MMM d, yyyy')}
              </span>
            </div>
            <div className="text-purple-600 font-semibold">
              {assignment.points} pts
            </div>
          </div>
        </div>

        {/* Submission Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">Submission Progress</label>
            <span className="text-xs font-semibold text-gray-600">{submittedCount} / {totalMembers}</span>
          </div>
          <div className="bg-gray-200 rounded-full h-2 w-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-purple-600 to-purple-500 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${submissionRate}%` }} 
            />
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => openSubmitModal(assignment)}
          disabled={isCompleted || submitting}
          className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            isCompleted
              ? 'bg-green-100 text-green-700 cursor-default'
              : isOverdue
              ? 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500'
              : daysUntilDue <= 3 && daysUntilDue > 0
              ? 'bg-orange-500 hover:bg-orange-600 text-white focus:ring-orange-400'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white focus:ring-indigo-500'
          } disabled:opacity-60`}
        >
          {isCompleted ? (
            <>
              <CheckCircle className="w-4 h-4" />
              Submitted
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Submit Assignment
            </>
          )}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Assignments</h1>
              <p className="text-gray-600 mt-1">Manage and submit your assignments</p>
            </div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 hover:bg-indigo-700 transition-all font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              <Plus className="w-5 h-5" />
              Create Assignment
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-center mb-2">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{pending.length}</div>
            <div className="text-sm text-gray-600">Pending</div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-center mb-2">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{completed.length}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-center mb-2">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{overdue.length}</div>
            <div className="text-sm text-gray-600">Overdue</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${
              activeTab === 'all'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            All ({myAssignments.length})
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${
              activeTab === 'pending'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Pending ({pending.length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${
              activeTab === 'completed'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Completed ({completed.length})
          </button>
          <button
            onClick={() => setActiveTab('overdue')}
            className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${
              activeTab === 'overdue'
                ? 'bg-red-100 text-red-700 shadow-md'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Overdue ({overdue.length})
          </button>
        </div>

        {/* Create Form Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-xl max-h-[90vh] overflow-y-auto border border-gray-200">
              <h2 className="text-2xl font-bold mb-6">Create New Assignment</h2>
              <form onSubmit={handleCreate} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Enter assignment title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    rows={4}
                    placeholder="Describe the assignment requirements"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Difficulty *</label>
                  <select
                    required
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="easy">Easy (10 pts)</option>
                    <option value="medium">Medium (30 pts)</option>
                    <option value="hard">Hard (50 pts)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Workspace *</label>
                  <select
                    required
                    value={formData.workspaceId}
                    onChange={(e) => setFormData({ ...formData, workspaceId: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">Select a workspace</option>
                    {workspaces.filter(w => w.members.includes(currentUser?.id || '')).map(w => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Due Date *</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Google Assignment Link (Google Docs, Drive, Classroom, Form)
                  </label>
                  <input
                    type="url"
                    value={formData.googleAssignmentUrl}
                    onChange={(e) => setFormData({ ...formData, googleAssignmentUrl: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="https://docs.google.com/... or https://drive.google.com/..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Must be a valid Google Docs, Drive, Classroom, or Forms link
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Attachment Link (Supporting materials)</label>
                  <input
                    type="url"
                    value={formData.attachmentUrl}
                    onChange={(e) => setFormData({ ...formData, attachmentUrl: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="https://drive.google.com/..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Attachment Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.attachmentName}
                    onChange={(e) => setFormData({ ...formData, attachmentName: e.target.value })}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="Assignment Document, Guidelines, etc."
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="submit" 
                    className="flex-1 bg-gray-900 text-white py-3 rounded-xl hover:bg-gray-800 font-semibold transition-colors"
                  >
                    Create Assignment
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1 bg-cyan-100/40 text-gray-700 py-3 rounded-xl hover:bg-cyan-200/50 font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Submit Modal */}
        {showSubmitModal && selectedAssignment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-lg w-full shadow-xl border border-gray-200">
              <h2 className="text-2xl font-bold mb-4">Submit Assignment</h2>
              <p className="text-gray-600 mb-6">
                Submitting: <span className="font-semibold text-gray-900">{selectedAssignment.title}</span>
              </p>
              
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Submission Link (Google Drive, GitHub, etc.)
                </label>
                <input
                  type="url"
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="https://drive.google.com/... (optional)"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Optional: Add a link to your work for reference
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleSubmit(selectedAssignment.id)}
                  disabled={submitting}
                  className="flex-1 bg-gray-900 text-white py-3 rounded-xl hover:bg-gray-800 font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Submit
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setShowSubmitModal(false);
                    setSubmissionUrl('');
                    setSelectedAssignment(null);
                  }}
                  disabled={submitting}
                  className="flex-1 bg-cyan-100/40 text-gray-700 py-3 rounded-xl hover:bg-cyan-200/50 font-semibold transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Assignments Grid */}
        {filteredAssignments.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredAssignments.map((assignment) => (
              <AssignmentCard key={assignment.id} assignment={assignment} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-300">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No assignments found</h3>
            <p className="text-gray-600">Create your first assignment to get started</p>
          </div>
        )}
      </div>
    </div>
  );
};