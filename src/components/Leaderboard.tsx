import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Trophy, TrendingUp, Flame, Award } from 'lucide-react';
import { motion } from 'motion/react';

export const Leaderboard = () => {
  const { leaderboard, currentUser } = useApp();
  const [view, setView] = useState<'overall' | 'points' | 'streak'>('overall');

  const sortedLeaderboard = [...leaderboard].sort((a, b) => {
    if (view === 'points') return b.points - a.points;
    if (view === 'streak') return b.streak - a.streak;
    return b.points - a.points; // overall
  });

  const topThree = sortedLeaderboard.slice(0, 3);
  const rest = sortedLeaderboard.slice(3);
  const currentUserRank = sortedLeaderboard.findIndex(entry => entry.userId === currentUser?.id) + 1;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Leaderboard</h1>
        <p className="text-gray-600 mt-1">Compete with your peers and climb to the top!</p>
      </div>

      {/* View Selector */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setView('overall')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            view === 'overall'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Overall
        </button>
        <button
          onClick={() => setView('points')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            view === 'points'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          By Points
        </button>
        <button
          onClick={() => setView('streak')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            view === 'streak'
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          By Streak
        </button>
      </div>

      {/* Top 3 Celebration */}
      <div className="mb-8 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-6 text-center">🏆 Top Performers 🏆</h2>
        
        {/* Animated GIF for #1 */}
        {topThree[0] && (
          <div className="mb-8 text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <img
                src="https://media.giphy.com/media/g9582DNuQppxC/giphy.gif"
                alt="Celebration"
                className="w-32 h-32 mx-auto rounded-full mb-4 border-4 border-yellow-400"
              />
              <h3 className="text-xl font-bold">👑 {topThree[0].username}</h3>
              <p className="text-sm opacity-90">Champion Leader</p>
            </motion.div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((entry, index) => {
            const badges = ['👑', '🥈', '🥉'];
            const colors = ['bg-yellow-400', 'bg-gray-300', 'bg-orange-400'];
            
            return (
              <motion.div
                key={entry.userId}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-6 ${
                  index === 0 ? 'md:col-span-3' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`${colors[index]} w-12 h-12 rounded-full flex items-center justify-center text-2xl`}>
                    {badges[index]}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{entry.username}</h3>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="flex items-center gap-1">
                        <Trophy className="w-4 h-4" />
                        {entry.points} pts
                      </span>
                      <span className="flex items-center gap-1">
                        <Award className="w-4 h-4" />
                        Lvl {entry.level}
                      </span>
                      <span className="flex items-center gap-1">
                        <Flame className="w-4 h-4" />
                        {entry.streak} days
                      </span>
                    </div>
                  </div>
                  <div className="text-3xl font-bold">#{index + 1}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Your Rank */}
      {currentUser && currentUserRank > 0 && (
        <div className="mb-6 bg-purple-50 border-2 border-purple-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-purple-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold">
                #{currentUserRank}
              </div>
              <div>
                <p className="font-semibold text-gray-900">Your Current Rank</p>
                <p className="text-sm text-gray-600">
                  {currentUserRank <= 3 ? 'Amazing! You\'re in the top 3!' : 
                   currentUserRank <= 10 ? 'Great job! Keep climbing!' :
                   'Keep studying to improve your rank!'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Points to next rank</p>
              <p className="text-xl font-bold text-purple-600">
                {currentUserRank > 1 
                  ? `${sortedLeaderboard[currentUserRank - 2].points - currentUser.points} pts`
                  : 'You\'re #1!'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Full Leaderboard */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">All Rankings</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {rest.map((entry) => (
            <motion.div
              key={entry.userId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`px-6 py-4 hover:bg-gray-50 transition-colors ${
                entry.userId === currentUser?.id ? 'bg-purple-50' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-semibold text-gray-700">
                    #{entry.rank}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {entry.username}
                      {entry.userId === currentUser?.id && (
                        <span className="ml-2 text-xs bg-purple-600 text-white px-2 py-0.5 rounded">
                          You
                        </span>
                      )}
                    </h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Trophy className="w-3 h-3" />
                        {entry.points} pts
                      </span>
                      <span className="flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        Lvl {entry.level}
                      </span>
                      <span className="flex items-center gap-1">
                        <Flame className="w-3 h-3" />
                        {entry.streak} days
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        {entry.completedTasks} tasks
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Progress</div>
                    <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className="bg-purple-600 h-2 rounded-full transition-all"
                        style={{ width: `${Math.min((entry.points / (entry.level * 50)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {leaderboard.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No leaderboard data yet</p>
          <p className="text-sm text-gray-500 mt-1">Complete tasks to see rankings</p>
        </div>
      )}
    </div>
  );
};
