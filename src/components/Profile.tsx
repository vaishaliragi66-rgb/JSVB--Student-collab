import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Trophy, TrendingUp, Flame, Award, Calendar, Target } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '../lib/supabase';

export const Profile = () => {
  const { currentUser, assignments, quizAttempts, workspaces, loading } = useApp();

  // Subscribe to profile updates
  useEffect(() => {
    if (!currentUser) return;
    
    const channel = supabase
      .channel(`user:${currentUser.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'users',
        filter: `id=eq.${currentUser.id}`,
      }, () => {
        // Profile updated
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id]);

  if (loading || !currentUser) return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="text-center">Loading...</div>
    </div>
  );

  const completedAssignments = assignments.filter(a =>
    a.submissions.some(s => s.userId === currentUser.id && s.status === 'completed')
  );

  const nextLevel = (currentUser.level + 1) * 50;
  const progressToNextLevel = ((currentUser.points % 50) / 50) * 100;

  const stats = [
    { label: 'Total Points', value: currentUser.points, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Current Level', value: currentUser.level, icon: Award, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Day Streak', value: currentUser.streak, icon: Flame, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Medals Earned', value: currentUser.medals.length, icon: Trophy, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Assignments Done', value: completedAssignments.length, icon: Target, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Quizzes Taken', value: quizAttempts.filter(qa => qa.userId === currentUser.id).length, icon: Calendar, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600 mt-1">View your achievements and progress</p>
      </div>

      {/* Profile Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-8 text-white mb-8">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-4xl">
            👤
          </div>
          <div className="flex-1">
            <h2 className="text-3xl font-bold mb-1">{currentUser.username}</h2>
            <p className="text-purple-100 mb-3">{currentUser.email}</p>
            <div className="flex items-center gap-4">
              <span className="bg-white bg-opacity-20 px-4 py-1 rounded-full text-sm">
                Level {currentUser.level}
              </span>
              <span className="text-sm">
                Member since {currentUser.createdAt ? format(new Date(currentUser.createdAt), 'MMM yyyy') : 'Recently'}
              </span>
            </div>
          </div>
        </div>

        {/* Level Progress */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-sm mb-2">
            <span>Progress to Level {currentUser.level + 1}</span>
            <span>{currentUser.points} / {nextLevel} pts</span>
          </div>
          <div className="bg-white bg-opacity-20 rounded-full h-3">
            <div
              className="bg-white rounded-full h-3 transition-all duration-500"
              style={{ width: `${progressToNextLevel}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={`${stat.bg} rounded-xl p-6 border border-gray-200`}>
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-8 h-8 ${stat.color}`} />
                <span className="text-3xl font-bold text-gray-900">{stat.value}</span>
              </div>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Medals & Achievements */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-600" />
          Medals & Achievements
        </h2>
        {currentUser.medals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentUser.medals.map((medal) => (
              <div
                key={medal.id}
                className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200"
              >
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{medal.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{medal.name}</h3>
                    <p className="text-sm text-gray-600">{medal.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Earned {format(new Date(medal.earnedAt), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No medals earned yet. Complete tasks to earn achievements!</p>
        )}
      </div>

      {/* Workspace Memberships */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Award className="w-6 h-6 text-purple-600" />
          Workspace Memberships
        </h2>
        <div className="space-y-3">
          {workspaces
            .filter(w => w.members.includes(currentUser.id))
            .map((workspace) => (
              <div key={workspace.id} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-semibold text-gray-900">{workspace.name}</h3>
                <p className="text-sm text-gray-600 mt-1">{workspace.description}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                  <span>{workspace.members.length} members</span>
                  <span>{workspace.assignments.length} assignments</span>
                  <span>{workspace.quizzes.length} quizzes</span>
                </div>
              </div>
            ))}
          {workspaces.filter(w => w.members.includes(currentUser.id)).length === 0 && (
            <p className="text-gray-500 text-center py-8">Not a member of any workspace yet</p>
          )}
        </div>
      </div>

      {/* Learning Goals Section */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <h2 className="text-xl font-semibold mb-2 text-gray-900">Keep Going! 🚀</h2>
        <p className="text-gray-600 mb-4">
          You're doing great! Here are some suggestions to level up faster:
        </p>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            Complete pending assignments to earn points
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            Take quizzes to test your knowledge
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            Help peers on whiteboard for bonus points
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            Maintain your streak by logging in daily
          </li>
          <li className="flex items-center gap-2">
            <span className="text-green-600">✓</span>
            Participate in study rooms and community chat
          </li>
        </ul>
      </div>
    </div>
  );
};
