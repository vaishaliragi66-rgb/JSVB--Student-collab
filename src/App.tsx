import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Toaster } from 'sonner';
import { Auth } from './components/Auth';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { MeetingRooms } from './components/MeetingRooms';
import { Assignments } from './components/Assignments';
import { Quizzes } from './components/Quizzes';
import { Whiteboard } from './components/Whiteboard';
import { StudyRooms } from './components/StudyRooms';
import { Workspaces } from './components/Workspaces';
import { Leaderboard } from './components/Leaderboard';
import { Chat } from './components/Chat';
import { Profile } from './components/Profile';
import { Notifications } from './components/Notifications';

const MainApp = () => {
  const { currentUser } = useApp();
  const [currentView, setCurrentView] = useState('dashboard');

  if (!currentUser) {
    return <Auth />;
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
      case 'study-rooms':
        return <StudyRooms />;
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
