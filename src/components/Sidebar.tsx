import React from 'react';
import { Home, Video, FileText, Brain, Presentation, Users, Trophy, MessageSquare, User, Bell, FolderOpen, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export const Sidebar = ({ currentView, onViewChange }: SidebarProps) => {
  const { currentUser, logout, notifications } = useApp();

  const unreadCount = notifications.filter(n => !n.read).length;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'meetings', label: 'Meeting Rooms', icon: Video },
    { id: 'assignments', label: 'Assignments', icon: FileText },
    { id: 'quizzes', label: 'MCQ Quizzes', icon: Brain },
    { id: 'whiteboard', label: 'Whiteboard', icon: Presentation },
    { id: 'study-rooms', label: 'Study Rooms', icon: Users },
    { id: 'workspaces', label: 'Workspaces', icon: FolderOpen },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'chat', label: 'Community Chat', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      <div className="p-6 border-b border-gray-200">
        <h1 className="font-bold text-xl text-purple-600">🎓 StudyHub</h1>
        {currentUser && (
          <div className="mt-4">
            <p className="text-sm text-gray-600">Welcome back,</p>
            <p className="font-semibold">{currentUser.username}</p>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                Lvl {currentUser.level}
              </span>
              <span className="text-gray-600">{currentUser.points} pts</span>
              <span className="text-orange-600">🔥 {currentUser.streak}</span>
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-colors relative ${
                currentView === item.id
                  ? 'bg-purple-50 text-purple-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};
