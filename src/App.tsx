import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Toaster } from 'sonner';
import { supabase } from './lib/supabase';
import AuthPage from './pages/AuthPage';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { MeetingRooms } from './components/MeetingRooms';
import { Assignments } from './components/Assignments';
import { Quizzes } from './components/Quizzes';
import { Whiteboard } from './components/Whiteboard';
import { Workspaces } from './components/Workspaces';
import { Leaderboard } from './components/Leaderboard';
import { Chat } from './components/Chat';
import { Profile } from './components/Profile';
import { Notifications } from './components/Notifications';

const MainApp = () => {
  const { currentUser, loading } = useApp();
  const [currentView, setCurrentView] = useState('dashboard');

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      // Session will be managed by AppContext
    };
    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthPage />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'meetings':
        return <MeetingRooms />;
      case 'assignments':
        return <Assignments />;
      case 'quizzes':
        return <Quizzes />;
      case 'whiteboard':
        return <Whiteboard />;
      case 'workspaces':
        return <Workspaces />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'chat':
        return <Chat />;
      case 'profile':
        return <Profile />;
      case 'notifications':
        return <Notifications />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <div className="flex-1 overflow-y-auto">
        {renderView()}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AppProvider>
      <MainApp />
      <Toaster position="top-right" richColors />
    </AppProvider>
  );
};

export default App;
