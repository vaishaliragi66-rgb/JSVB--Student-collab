import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Users, ExternalLink, LogOut, LogIn } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export const StudyRooms = () => {
  const { currentUser, studyRooms, users, workspaces, createStudyRoom, joinStudyRoom, leaveStudyRoom } = useApp();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    meetingLink: '',
    whiteboardEnabled: true,
    chatEnabled: true,
    workspaceId: '',
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    createStudyRoom({
      ...formData,
      createdBy: currentUser.id,
      participants: [currentUser.id],
      status: 'active',
      createdAt: new Date(),
    });

    setShowCreateForm(false);
    setFormData({
      name: '',
      meetingLink: '',
      whiteboardEnabled: true,
      chatEnabled: true,
      workspaceId: '',
    });
    toast.success('Study room created!');
  };

  const handleJoin = (roomId: string) => {
    joinStudyRoom(roomId);
    toast.success('Joined study room!');
  };

  const handleLeave = (roomId: string) => {
    leaveStudyRoom(roomId);
    toast.success('Left study room');
  };

  const activeRooms = studyRooms.filter(sr => sr.status === 'active');

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Rooms</h1>
          <p className="text-gray-600 mt-1">Join or create collaborative study sessions</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-purple-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-purple-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Room
        </button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full">
            <h2 className="text-xl font-bold mb-4">Create Study Room</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., Calculus Study Group"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Link (optional)</label>
                <input
                  type="url"
                  value={formData.meetingLink}
                  onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="https://zoom.us/j/... or Google Meet link"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Workspace (optional)</label>
                <select
                  value={formData.workspaceId}
                  onChange={(e) => setFormData({ ...formData, workspaceId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">None</option>
                  {workspaces.filter(w => w.members.includes(currentUser?.id || '')).map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.whiteboardEnabled}
                    onChange={(e) => setFormData({ ...formData, whiteboardEnabled: e.target.checked })}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-sm text-gray-700">Enable Whiteboard</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.chatEnabled}
                    onChange={(e) => setFormData({ ...formData, chatEnabled: e.target.checked })}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-sm text-gray-700">Enable Chat</span>
                </label>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700">
                  Create Room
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

      {/* Active Rooms */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeRooms.map((room) => {
          const creator = users.find(u => u.id === room.createdBy);
          const workspace = workspaces.find(w => w.id === room.workspaceId);
          const isParticipant = room.participants.includes(currentUser?.id || '');

          return (
            <div key={room.id} className={`bg-white rounded-xl border-2 p-6 hover:shadow-lg transition-shadow ${
              isParticipant ? 'border-purple-300 bg-purple-50' : 'border-gray-200'
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{room.name}</h3>
                  <p className="text-sm text-gray-600">By {creator?.username}</p>
                </div>
                {isParticipant && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                    Joined
                  </span>
                )}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4" />
                  <span>{room.participants.length} participant{room.participants.length > 1 ? 's' : ''}</span>
                </div>
                {workspace && (
                  <p className="text-sm text-gray-600">Workspace: {workspace.name}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {room.whiteboardEnabled && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                    📝 Whiteboard
                  </span>
                )}
                {room.chatEnabled && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                    💬 Chat
                  </span>
                )}
                {room.meetingLink && (
                  <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                    🎥 Meeting
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                {isParticipant ? (
                  <>
                    {room.meetingLink && (
                      <a
                        href={room.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-purple-600 text-white py-2 px-3 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 text-sm"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Join
                      </a>
                    )}
                    <button
                      onClick={() => handleLeave(room.id)}
                      className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Leave
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleJoin(room.id)}
                    className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    Join Room
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {activeRooms.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No active study rooms</p>
          <p className="text-sm text-gray-500 mt-1">Create a room to start collaborating</p>
        </div>
      )}
    </div>
  );
};
