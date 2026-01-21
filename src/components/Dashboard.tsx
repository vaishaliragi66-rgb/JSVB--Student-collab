import React from 'react';
import { useApp } from '../context/AppContext';
import { Trophy, TrendingUp, Calendar, Flame } from 'lucide-react';
import { format } from 'date-fns';

export const Dashboard = () => {
  const { currentUser, assignments, meetings, studyRooms } = useApp();

  if (!currentUser) return null;

  const pendingAssignments = assignments.filter(
    a => !a.submissions.some(s => s.userId === currentUser.id && s.status === 'completed')
  );

  const upcomingMeetings = meetings
    .filter(m => m.status === 'upcoming' && new Date(m.scheduledTime) > new Date())
    .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())
    .slice(0, 3);

  const activeStudyRooms = studyRooms.filter(sr => sr.status === 'active');

  const recentMedals = [...currentUser.medals]
    .sort((a, b) => new Date(b.earnedAt).getTime() - new Date(a.earnedAt).getTime())
    .slice(0, 3);

  const nextLevel = (currentUser.level + 1) * 50;
  const progressToNextLevel = ((currentUser.points % 50) / 50) * 100;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back, {currentUser.username}! Here's your overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <Trophy className="w-8 h-8 opacity-80" />
            <span className="text-2xl font-bold">Lvl {currentUser.level}</span>
          </div>
          <p className="text-sm opacity-90">Current Level</p>
          <div className="mt-4">
            <div className="bg-white bg-opacity-20 rounded-full h-2">
              <div
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{ width: `${progressToNextLevel}%` }}
              />
            </div>
            <p className="text-xs mt-1 opacity-80">{currentUser.points} / {nextLevel} pts to next level</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 text-green-500" />
            <span className="text-2xl font-bold text-gray-900">{currentUser.points}</span>
          </div>
          <p className="text-sm text-gray-600">Total Points</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <Flame className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold text-gray-900">{currentUser.streak}</span>
          </div>
          <p className="text-sm text-gray-600">Day Streak</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <span className="text-2xl font-bold text-gray-900">{currentUser.medals.length}</span>
          </div>
          <p className="text-sm text-gray-600">Medals Earned</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Assignments */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            Pending Assignments ({pendingAssignments.length})
          </h2>
          <div className="space-y-3">
            {pendingAssignments.slice(0, 3).map((assignment) => (
              <div key={assignment.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{assignment.title}</h3>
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
                <p className="text-xs text-gray-500 mt-2">
                  Due: {format(new Date(assignment.dueDate), 'MMM dd, yyyy')}
                </p>
              </div>
            ))}
            {pendingAssignments.length === 0 && (
              <p className="text-gray-500 text-center py-4">All caught up! 🎉</p>
            )}
          </div>
        </div>

        {/* Upcoming Meetings */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            Upcoming Meetings
          </h2>
          <div className="space-y-3">
            {upcomingMeetings.map((meeting) => (
              <div key={meeting.id} className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{meeting.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{meeting.description}</p>
                  </div>
                  {meeting.reminderEnabled && (
                    <span className="text-yellow-500">🔔</span>
                  )}
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  {format(new Date(meeting.scheduledTime), 'MMM dd, yyyy · h:mm a')}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs bg-white px-2 py-1 rounded border border-blue-200">
                    {meeting.meetingType}
                  </span>
                  <span className="text-xs text-gray-500">
                    {meeting.acceptedPeers.length} accepted
                  </span>
                </div>
              </div>
            ))}
            {upcomingMeetings.length === 0 && (
              <p className="text-gray-500 text-center py-4">No upcoming meetings</p>
            )}
          </div>
        </div>

        {/* Recent Medals */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-600" />
            Recent Achievements
          </h2>
          <div className="space-y-3">
            {recentMedals.map((medal) => (
              <div key={medal.id} className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{medal.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{medal.name}</h3>
                    <p className="text-sm text-gray-600">{medal.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Earned {format(new Date(medal.earnedAt), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {recentMedals.length === 0 && (
              <p className="text-gray-500 text-center py-4">Complete tasks to earn medals!</p>
            )}
          </div>
        </div>

        {/* Active Study Rooms */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-green-600" />
            Active Study Rooms
          </h2>
          <div className="space-y-3">
            {activeStudyRooms.map((room) => (
              <div key={room.id} className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="font-medium text-gray-900">{room.name}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {room.participants.length} participants
                </p>
                <div className="mt-2 flex gap-2">
                  {room.whiteboardEnabled && (
                    <span className="text-xs bg-white px-2 py-1 rounded border border-green-200">
                      📝 Whiteboard
                    </span>
                  )}
                  {room.chatEnabled && (
                    <span className="text-xs bg-white px-2 py-1 rounded border border-green-200">
                      💬 Chat
                    </span>
                  )}
                </div>
              </div>
            ))}
            {activeStudyRooms.length === 0 && (
              <p className="text-gray-500 text-center py-4">No active study rooms</p>
            )}
          </div>
        </div>
      </div>

      {/* Weekly Summary */}
      <div className="mt-6 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
        <h2 className="text-xl font-semibold mb-2">Weekly Progress Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div>
            <p className="text-3xl font-bold">{pendingAssignments.length}</p>
            <p className="text-sm opacity-90">Tasks Pending</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{currentUser.streak}</p>
            <p className="text-sm opacity-90">Day Streak</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{upcomingMeetings.length}</p>
            <p className="text-sm opacity-90">Meetings Scheduled</p>
          </div>
          <div>
            <p className="text-3xl font-bold">{currentUser.medals.length}</p>
            <p className="text-sm opacity-90">Total Medals</p>
          </div>
        </div>
      </div>
    </div>
  );
};
