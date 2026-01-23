import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Video, Bell, BellOff, ExternalLink, Edit, Trash2, Users, Calendar, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import { Meeting } from '../types';

export const MeetingRooms = () => {
  const { currentUser, meetings, users, addMeeting, updateMeeting, deleteMeeting, loading } = useApp();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const channel = supabase
      .channel('meetings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'meetings' }, () => {})
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    meetingType: 'zoom' as 'zoom' | 'google-meet' | 'teams' | 'other',
    meetingLink: '',
    scheduledTime: '',
    invitedPeers: [] as string[],
    reminderEnabled: true,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setSubmitting(true);
    try {
      if (editingMeeting) {
        await updateMeeting(editingMeeting.id, {
          ...formData,
          scheduledTime: new Date(formData.scheduledTime),
        });
        toast.success('Meeting updated!');
        setEditingMeeting(null);
      } else {
        await addMeeting({
          ...formData,
          scheduledTime: new Date(formData.scheduledTime),
          createdBy: currentUser.id,
          acceptedPeers: [],
          status: 'upcoming',
        });
        toast.success('Meeting created!');
      }

      setShowCreateForm(false);
      setFormData({
        title: '',
        description: '',
        meetingType: 'zoom',
        meetingLink: '',
        scheduledTime: '',
        invitedPeers: [],
        reminderEnabled: true,
      });
    } catch (error: any) {
      toast.error(error.message || 'Failed to save meeting');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setFormData({
      title: meeting.title,
      description: meeting.description,
      meetingType: meeting.meetingType,
      meetingLink: meeting.meetingLink,
      scheduledTime: format(new Date(meeting.scheduledTime), "yyyy-MM-dd'T'HH:mm"),
      invitedPeers: meeting.invitedPeers,
      reminderEnabled: meeting.reminderEnabled,
    });
    setShowCreateForm(true);
  };

  const togglePeerInvite = (userId: string) => {
    setFormData(prev => ({
      ...prev,
      invitedPeers: prev.invitedPeers.includes(userId)
        ? prev.invitedPeers.filter(id => id !== userId)
        : [...prev.invitedPeers, userId],
    }));
  };

  const acceptMeeting = (meetingId: string) => {
    if (!currentUser) return;
    const meeting = meetings.find(m => m.id === meetingId);
    if (meeting && !meeting.acceptedPeers.includes(currentUser.id)) {
      updateMeeting(meetingId, {
        acceptedPeers: [...meeting.acceptedPeers, currentUser.id],
      });
    }
  };

  const upcomingMeetings = meetings.filter(m => m.status === 'upcoming');
  const completedMeetings = meetings.filter(m => m.status === 'completed');

  const getMeetingIcon = (type: string) => {
    switch (type) {
      case 'zoom':
        return '🎥';
      case 'google-meet':
        return '📹';
      case 'teams':
        return '💼';
      default:
        return '🔗';
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Meeting Rooms</h1>
          <p className="text-gray-600 mt-1">Schedule and manage study sessions with external meeting links</p>
        </div>
        <button
          onClick={() => {
            setShowCreateForm(true);
            setEditingMeeting(null);
            setFormData({
              title: '',
              description: '',
              meetingType: 'zoom',
              meetingLink: '',
              scheduledTime: '',
              invitedPeers: [],
              reminderEnabled: true,
            });
          }}
          className="bg-purple-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-purple-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Meeting
        </button>
      </div>

      {/* Create/Edit Meeting Form */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingMeeting ? 'Edit Meeting' : 'Create New Meeting'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meeting Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., Calculus Study Session"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows={3}
                  placeholder="Brief description of the meeting"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meeting Type *
                </label>
                <select
                  required
                  value={formData.meetingType}
                  onChange={(e) => setFormData({ ...formData, meetingType: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="zoom">Zoom</option>
                  <option value="google-meet">Google Meet</option>
                  <option value="teams">Microsoft Teams</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meeting Link *
                </label>
                <input
                  type="url"
                  required
                  value={formData.meetingLink}
                  onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="https://zoom.us/j/123456789 or https://meet.google.com/abc-defg-hij"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Scheduled Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formData.scheduledTime}
                  onChange={(e) => setFormData({ ...formData, scheduledTime: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Invite Peers
                </label>
                <div className="border border-gray-300 rounded-lg p-4 max-h-40 overflow-y-auto">
                  {users.filter(u => u.id !== currentUser?.id).map((user) => (
                    <label key={user.id} className="flex items-center gap-2 mb-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.invitedPeers.includes(user.id)}
                        onChange={() => togglePeerInvite(user.id)}
                        className="w-4 h-4 text-purple-600"
                      />
                      <span className="text-sm">{user.username}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.reminderEnabled}
                    onChange={(e) => setFormData({ ...formData, reminderEnabled: e.target.checked })}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-sm text-gray-700">Enable reminder notifications</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  {editingMeeting ? 'Update Meeting' : 'Create Meeting'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setEditingMeeting(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upcoming Meetings */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Upcoming Meetings</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {upcomingMeetings.map((meeting) => {
            const creator = users.find(u => u.id === meeting.createdBy);
            const isInvited = meeting.invitedPeers.includes(currentUser?.id || '');
            const hasAccepted = meeting.acceptedPeers.includes(currentUser?.id || '');

            return (
              <div key={meeting.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getMeetingIcon(meeting.meetingType)}</span>
                    <div>
                      <h3 className="font-semibold text-gray-900">{meeting.title}</h3>
                      <p className="text-sm text-gray-600">{meeting.description}</p>
                    </div>
                  </div>
                  {meeting.reminderEnabled ? (
                    <Bell className="w-5 h-5 text-yellow-500" />
                  ) : (
                    <BellOff className="w-5 h-5 text-gray-400" />
                  )}
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(meeting.scheduledTime), 'MMM dd, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{format(new Date(meeting.scheduledTime), 'h:mm a')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>{meeting.acceptedPeers.length} / {meeting.invitedPeers.length} accepted</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                    {meeting.meetingType}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                    By {creator?.username}
                  </span>
                  {isInvited && !hasAccepted && (
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded">
                      Invited
                    </span>
                  )}
                  {hasAccepted && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                      ✓ Accepted
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <a
                    href={meeting.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-purple-700 transition-colors text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Join Meeting
                  </a>
                  {isInvited && !hasAccepted && (
                    <button
                      onClick={() => acceptMeeting(meeting.id)}
                      className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
                    >
                      Accept
                    </button>
                  )}
                  {meeting.createdBy === currentUser?.id && (
                    <>
                      <button
                        onClick={() => handleEdit(meeting)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteMeeting(meeting.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {upcomingMeetings.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <Video className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No upcoming meetings scheduled</p>
            <p className="text-sm text-gray-500 mt-1">Create a meeting to collaborate with peers</p>
          </div>
        )}
      </div>

      {/* Completed Meetings */}
      {completedMeetings.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Completed Meetings</h2>
          <div className="space-y-3">
            {completedMeetings.map((meeting) => {
              const creator = users.find(u => u.id === meeting.createdBy);
              return (
                <div key={meeting.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl opacity-50">{getMeetingIcon(meeting.meetingType)}</span>
                      <div>
                        <h3 className="font-medium text-gray-900">{meeting.title}</h3>
                        <p className="text-sm text-gray-600">
                          {format(new Date(meeting.scheduledTime), 'MMM dd, yyyy · h:mm a')} • By {creator?.username}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded">
                      Completed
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
