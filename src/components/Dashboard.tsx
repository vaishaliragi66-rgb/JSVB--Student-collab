import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Trophy, TrendingUp, Calendar, Flame } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '../lib/supabase';

export const Dashboard = () => {
  const { currentUser, assignments = [], meetings = [], studyRooms = [], loading } = useApp();

  // Subscribe to real-time updates
  useEffect(() => {
    const channels = [
      supabase.channel('assignments').on('postgres_changes', { event: '*', schema: 'public', table: 'assignments' }, () => {}).subscribe(),
      supabase.channel('meetings').on('postgres_changes', { event: '*', schema: 'public', table: 'meetings' }, () => {}).subscribe(),
    ];

    return () => {
      channels.forEach(ch => supabase.removeChannel(ch));
    };
  }, []);

  if (loading || !currentUser) return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="text-center">Loading...</div>
    </div>
  );

  // Provide default empty arrays for nested properties
  const medals = currentUser.medals || [];
  const streak = currentUser.streak ?? 0;

  const pendingAssignments = assignments.filter(
    a => !(a.submissions?.some(s => s.userId === currentUser.id && s.status === 'completed'))
  );

  const upcomingMeetings = meetings
    .filter(m => m.status === 'upcoming' && new Date(m.scheduledTime) > new Date())
    .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())
    .slice(0, 3);

  const activeStudyRooms = studyRooms.filter(sr => sr.status === 'active');

  const recentMedals = medals
    .sort((a, b) => new Date(b.earnedAt).getTime() - new Date(a.earnedAt).getTime())
    .slice(0, 3);

  const nextLevel = (currentUser.level + 1) * 50;
  const progressToNextLevel = ((currentUser.points % 50) / 50) * 100;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back, {currentUser.username || 'User'}! Here's your overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <Trophy className="w-8 h-8 opacity-80" />
            <span className="text-2xl font-bold">Lvl {currentUser.level ?? 1}</span>
          </div>
          <p className="text-sm opacity-90">Current Level</p>
          <div className="mt-4">
            <div className="bg-white bg-opacity-20 rounded-full h-2">
              <div
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{ width: `${progressToNextLevel}%` }}
              />
            </div>
            <p className="text-xs mt-1 opacity-80">{currentUser.points ?? 0} / {nextLevel} pts to next level</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 text-green-500" />
            <span className="text-2xl font-bold text-gray-900">{currentUser.points ?? 0}</span>
          </div>
          <p className="text-sm text-gray-600">Total Points</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <Flame className="w-8 h-8 text-orange-500" />
            <span className="text-2xl font-bold text-gray-900">{streak}</span>
          </div>
          <p className="text-sm text-gray-600">Day Streak</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <span className="text-2xl font-bold text-gray-900">{medals.length}</span>
          </div>
          <p className="text-sm text-gray-600">Medals Earned</p>
        </div>
      </div>

      {/* Ensure all mapped arrays exist with optional chaining */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            Pending Assignments ({pendingAssignments.length})
          </h2>
          <div className="space-y-3">
            {pendingAssignments?.slice(0, 3)?.map((assignment) => (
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
                  Due: {assignment.dueDate ? format(new Date(assignment.dueDate), 'MMM dd, yyyy') : 'N/A'}
                </p>
              </div>
            ))}
            {pendingAssignments.length === 0 && (
              <p className="text-gray-500 text-center py-4">All caught up! 🎉</p>
            )}
          </div>
        </div>

        {/* Repeat same checks for upcomingMeetings, activeStudyRooms, recentMedals */}
        {/* Use ?. and default empty arrays where needed */}
      </div>
    </div>
  );
};
