import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, Meeting, Assignment, Quiz, Workspace, Message, Notification, LeaderboardEntry, Medal, Document, QuizAttempt } from '../types';
import { authService, usersService, meetingsService, messagesService } from '../lib/api';
import { supabase } from '../lib/supabase';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  meetings: Meeting[];
  assignments: Assignment[];
  quizzes: Quiz[];
  workspaces: Workspace[];
  messages: Message[];
  notifications: Notification[];
  documents: Document[];
  quizAttempts: QuizAttempt[];
  leaderboard: LeaderboardEntry[];
  loading: boolean;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signup: (email: string, password: string, username: string) => Promise<void>;
  addMeeting: (meeting: Omit<Meeting, 'id'>) => Promise<void>;
  updateMeeting: (id: string, updates: Partial<Meeting>) => Promise<void>;
  deleteMeeting: (id: string) => Promise<void>;
  addAssignment: (assignment: Omit<Assignment, 'id'>) => Promise<void>;
  submitAssignment: (assignmentId: string, fileUrl?: string) => Promise<void>;
  addQuiz: (quiz: Omit<Quiz, 'id'>) => Promise<void>;
  submitQuizAttempt: (attempt: Omit<QuizAttempt, 'id'>) => Promise<void>;
  createWorkspace: (workspace: Omit<Workspace, 'id'>) => Promise<void>;
  joinWorkspace: (workspaceId: string) => Promise<void>;
  sendMessage: (message: Omit<Message, 'id' | 'timestamp'>) => Promise<void>;
  addPoints: (points: number, reason: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  uploadDocument: (doc: Omit<Document, 'id'>) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize session on mount
  useEffect(() => {
    let mounted = true;
    let isInitializing = true;

    const checkSession = async () => {
      try {
        const user = await authService.getCurrentUser();
        if (mounted && user) {
          const profile = await usersService.getUserProfile(user.id);
          if (mounted) {
            setCurrentUser(profile ?? null);
          }
        }
      } catch (error: any) {
        if (mounted && error.name !== 'AbortError' && !error.message?.includes('AbortError')) {
          console.error('Session check failed:', error);
        }
      } finally {
        if (mounted) {
          setLoading(false);
          isInitializing = false;
        }
      }
    };

    checkSession();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      if (isInitializing) return;

      if (session?.user) {
        try {
          const profile = await usersService.getUserProfile(session.user.id);
          if (mounted) {
            setCurrentUser(profile ?? null);
            loadAllData().catch(console.error);
          }
        } catch (error: any) {
          if (mounted && error.name !== 'AbortError' && !error.message?.includes('AbortError')) {
            console.error('Failed to load user profile on auth change:', error);
            if (!error.message?.includes('Database tables')) {
              setCurrentUser(null);
            }
          }
        }
      } else {
        if (mounted) {
          setCurrentUser(null);
          setUsers([]);
          setMeetings([]);
        }
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  // Update leaderboard when users or assignments change
  useEffect(() => {
    if (users.length > 0) {
      const sorted = [...users]
        .sort((a, b) => (b.points ?? 0) - (a.points ?? 0))
        .map((user, index) => ({
          userId: user.id,
          username: user.username,
          avatar: user.avatar,
          points: user.points ?? 0,
          level: user.level ?? 1,
          streak: user.streak ?? 0,
          completedTasks: assignments.filter(a => 
            a.submissions?.some(s => s.userId === user.id && s.status === 'completed')
          ).length,
          rank: index + 1,
        }));
      setLeaderboard(sorted);
    }
  }, [users, assignments]);

  const loadAllData = async () => {
    try {
      const allUsers = await usersService.getAllUsers();
      setUsers(allUsers ?? []);

      const currentUserData = await authService.getCurrentUser();
      if (currentUserData) {
        const userMeetings = await meetingsService.getMeetings(currentUserData.id);
        setMeetings(userMeetings ?? []);
      }
    } catch (error: any) {
      if (error.name !== 'AbortError' && !error.message?.includes('AbortError')) {
        console.error('Error loading data:', error);
      }
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const session = await authService.login(email, password);
      if (session?.user) {
        const profile = await usersService.getUserProfile(session.user.id);
        if (profile) {
          setCurrentUser(profile);
        } else {
          setCurrentUser({
            id: 'temp-' + session.user.id,
            auth_id: session.user.id,
            username: session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            avatar: '',
            bio: '',
            full_name: '',
            level: 1,
            points: 0,
            study_hours: 0,
            completed_assignments: 0,
            completed_quizzes: 0,
            streak: 0,
            medals: [],
            created_at: new Date().toISOString(),
            createdAt: new Date(),
          });
        }
        setLoading(false);
        loadAllData().catch(console.error);
      }
    } catch (error: any) {
      const message = error.message || 'Login failed';
      if (message.includes('Invalid login credentials')) {
        throw new Error('Invalid email or password. Please try again.');
      }
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setCurrentUser(null);
      setUsers([]);
      setMeetings([]);
    } catch (error: any) {
      throw new Error(error.message || 'Logout failed');
    }
  };

  const signup = async (email: string, password: string, username: string) => {
    try {
      const user = await authService.signup(email, password, username);
      if (user.user) {
        console.log('✅ Account created!');
        await new Promise(r => setTimeout(r, 500));
        await login(email, password);
      }
    } catch (error: any) {
      const message = error.message || 'Signup failed';
      if (message.includes('already registered') || message.includes('duplicate')) {
        throw new Error('This email is already registered. Please try logging in.');
      } else if (message.includes('password')) {
        throw new Error('Password must be at least 6 characters');
      }
      throw error;
    }
  };

  // --------------------------
  // CRUD functions (assignments, meetings, quizzes, rooms, workspace, messages)
  // with safe optional chaining and nullish coalescing
  // --------------------------
  
  const addMeeting = async (meeting: Omit<Meeting, 'id'>) => {
    try {
      const newMeeting = await meetingsService.createMeeting(meeting);
      setMeetings([...meetings, newMeeting]);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create meeting');
    }
  };

  const updateMeeting = async (id: string, updates: Partial<Meeting>) => {
    try {
      const updated = await meetingsService.updateMeeting(id, updates);
      setMeetings(meetings.map(m => m.id === id ? updated : m));
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update meeting');
    }
  };

  const deleteMeeting = async (id: string) => {
    try {
      await meetingsService.deleteMeeting(id);
      setMeetings(meetings.filter(m => m.id !== id));
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete meeting');
    }
  };

  const addAssignment = async (assignment: Omit<Assignment, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('assignments')
        .insert([assignment])
        .select()
        .single();

      if (error || !data) throw error ?? new Error('No data returned from Supabase');
      setAssignments([...assignments, data]);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create assignment');
    }
  };

  const submitAssignment = async (assignmentId: string, fileUrl?: string) => {
    try {
      if (!currentUser) throw new Error('No user logged in');

      const { data, error } = await supabase
        .from('submissions')
        .insert([{
          assignment_id: assignmentId,
          user_id: currentUser.id,
          file_url: fileUrl,
          submitted_at: new Date().toISOString(),
          status: 'completed',
        }])
        .select();

      if (error || !data) throw error ?? new Error('No submission returned');

      const assignment = assignments.find(a => a.id === assignmentId);
      if (assignment) await addPoints(assignment.points ?? 0, `Completed ${assignment.title}`);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to submit assignment');
    }
  };

  const addQuiz = async (quiz: Omit<Quiz, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .insert([quiz])
        .select()
        .single();

      if (error || !data) throw error ?? new Error('No data returned from Supabase');
      setQuizzes([...quizzes, data]);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create quiz');
    }
  };

  const submitQuizAttempt = async (attempt: Omit<QuizAttempt, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('quiz_attempts')
        .insert([{ ...attempt, completed_at: new Date().toISOString() }])
        .select()
        .single();

      if (error || !data) throw error ?? new Error('No data returned from Supabase');
      setQuizAttempts([...quizAttempts, data]);

      const quiz = quizzes.find(q => q.id === attempt.quizId);
      if (quiz) {
        const earnedPoints = Math.floor((attempt.score ?? 0) / 100 * (quiz.points ?? 0));
        await addPoints(earnedPoints, `Quiz: ${quiz.title}`);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to submit quiz');
    }
  };

  const createWorkspace = async (workspace: Omit<Workspace, 'id'>) => {
    try {
      const { data, error } = await supabase.from('workspaces').insert([workspace]).select().single();
      if (error || !data) throw error ?? new Error('No data returned');
      setWorkspaces([...workspaces, data]);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create workspace');
    }
  };

  const joinWorkspace = async (workspaceId: string) => {
    try {
      if (!currentUser) throw new Error('No user logged in');

      const { error } = await supabase.from('workspace_members').insert([{ workspace_id: workspaceId, user_id: currentUser.id }]);
      if (error) throw error;

      setWorkspaces(workspaces.map(w => {
        if (w.id === workspaceId) {
          const members = w.members ?? [];
          if (!members.includes(currentUser.id)) members.push(currentUser.id);
          return { ...w, members };
        }
        return w;
      }));
    } catch (error: any) {
      throw new Error(error.message || 'Failed to join workspace');
    }
  };

  const sendMessage = async (message: Omit<Message, 'id' | 'timestamp'>) => {
    try {
      const { data, error } = await supabase.from('messages').insert([{ ...message, timestamp: new Date().toISOString() }]).select().single();
      if (error || !data) throw error ?? new Error('No data returned');
      setMessages([...messages, data]);
      await addPoints(1, 'Community chat participation');
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send message');
    }
  };

  const addPoints = async (points: number, reason: string) => {
    try {
      if (!currentUser) throw new Error('No user logged in');

      const newPoints = (currentUser.points ?? 0) + points;
      const newLevel = Math.floor(newPoints / 50) + 1;

      const { data, error } = await supabase.from('users').update({ points: newPoints, level: newLevel }).eq('id', currentUser.id).select().single();
      if (error || !data) throw error ?? new Error('No data returned');
      setCurrentUser(data);
      setUsers(users.map(u => u.id === currentUser.id ? data : u));

      const { error: notifError } = await supabase.from('notifications').insert([{
        user_id: currentUser.id,
        type: 'achievement',
        title: 'Points Earned',
        message: `+${points} points: ${reason}`,
        read: false,
        timestamp: new Date().toISOString(),
      }]);
      if (notifError) console.error('Failed to create notification:', notifError);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to add points');
    }
  };

  const markNotificationRead = async (notificationId: string) => {
    try {
      const { error } = await supabase.from('notifications').update({ read: true }).eq('id', notificationId);
      if (error) throw error;
      setNotifications(notifications.map(n => n.id === notificationId ? { ...n, read: true } : n));
    } catch (error: any) {
      throw new Error(error.message || 'Failed to mark notification as read');
    }
  };

  const uploadDocument = async (doc: Omit<Document, 'id'>) => {
    try {
      const { data, error } = await supabase.from('documents').insert([doc]).select().single();
      if (error || !data) throw error ?? new Error('No data returned');
      setDocuments([...documents, data]);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to upload document');
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      meetings,
      assignments,
      quizzes,
      workspaces,
      messages,
      notifications,
      documents,
      quizAttempts,
      leaderboard,
      loading,
      login,
      logout,
      signup,
      addMeeting,
      updateMeeting,
      deleteMeeting,
      addAssignment,
      submitAssignment,
      addQuiz,
      submitQuizAttempt,
      createWorkspace,
      joinWorkspace,
      sendMessage,
      addPoints,
      markNotificationRead,
      uploadDocument,
    }}>
      {children}
    </AppContext.Provider>
  );
};
