import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, Meeting, Assignment, Quiz, StudyRoom, Workspace, Message, Notification, LeaderboardEntry, Medal, Document, QuizAttempt } from '../types';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  meetings: Meeting[];
  assignments: Assignment[];
  quizzes: Quiz[];
  studyRooms: StudyRoom[];
  workspaces: Workspace[];
  messages: Message[];
  notifications: Notification[];
  documents: Document[];
  quizAttempts: QuizAttempt[];
  leaderboard: LeaderboardEntry[];
  
  // Actions
  login: (username: string, password: string) => boolean;
  logout: () => void;
  signup: (username: string, email: string, password: string) => boolean;
  addMeeting: (meeting: Omit<Meeting, 'id'>) => void;
  updateMeeting: (id: string, updates: Partial<Meeting>) => void;
  deleteMeeting: (id: string) => void;
  addAssignment: (assignment: Omit<Assignment, 'id'>) => void;
  submitAssignment: (assignmentId: string, fileUrl?: string) => void;
  addQuiz: (quiz: Omit<Quiz, 'id'>) => void;
  submitQuizAttempt: (attempt: Omit<QuizAttempt, 'id'>) => void;
  createStudyRoom: (room: Omit<StudyRoom, 'id'>) => void;
  joinStudyRoom: (roomId: string) => void;
  leaveStudyRoom: (roomId: string) => void;
  createWorkspace: (workspace: Omit<Workspace, 'id'>) => void;
  joinWorkspace: (workspaceId: string) => void;
  sendMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  addPoints: (points: number, reason: string) => void;
  markNotificationRead: (notificationId: string) => void;
  uploadDocument: (doc: Omit<Document, 'id'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

// Mock data
const mockUsers: User[] = [
  {
    id: '1',
    username: 'alex_student',
    email: 'alex@student.com',
    points: 450,
    level: 8,
    streak: 12,
    medals: [
      { id: 'm1', name: 'First Assignment', description: 'Complete your first assignment', icon: '🏆', earnedAt: new Date('2024-01-15') },
      { id: 'm2', name: '7-Day Streak', description: 'Log in for 7 consecutive days', icon: '🔥', earnedAt: new Date('2024-01-20') },
      { id: 'm3', name: 'Quiz Master', description: 'Score 100% on 5 quizzes', icon: '📚', earnedAt: new Date('2024-01-18') },
    ],
    createdAt: new Date('2024-01-10'),
  },
  {
    id: '2',
    username: 'sarah_learns',
    email: 'sarah@student.com',
    points: 520,
    level: 9,
    streak: 15,
    medals: [
      { id: 'm4', name: 'Whiteboard Teacher', description: 'Help 10+ peers', icon: '🎨', earnedAt: new Date('2024-01-19') },
    ],
    createdAt: new Date('2024-01-08'),
  },
  {
    id: '3',
    username: 'mike_study',
    email: 'mike@student.com',
    points: 380,
    level: 7,
    streak: 8,
    medals: [],
    createdAt: new Date('2024-01-12'),
  },
];

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(mockUsers[0]);
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [meetings, setMeetings] = useState<Meeting[]>([
    {
      id: 'mt1',
      title: 'Calculus Study Session',
      description: 'Review for midterm exam',
      meetingType: 'zoom',
      meetingLink: 'https://zoom.us/j/123456789',
      scheduledTime: new Date('2026-01-22T14:00:00'),
      createdBy: '1',
      invitedPeers: ['2', '3'],
      acceptedPeers: ['2'],
      reminderEnabled: true,
      status: 'upcoming',
    },
    {
      id: 'mt2',
      title: 'Physics Problem Solving',
      description: 'Work through chapter 5 problems together',
      meetingType: 'google-meet',
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      scheduledTime: new Date('2026-01-23T16:30:00'),
      createdBy: '2',
      invitedPeers: ['1', '3'],
      acceptedPeers: ['1', '3'],
      reminderEnabled: true,
      status: 'upcoming',
    },
  ]);
  
  const [assignments, setAssignments] = useState<Assignment[]>([
    {
      id: 'a1',
      title: 'Linear Algebra Problem Set',
      description: 'Complete exercises 1-20 from chapter 3',
      difficulty: 'medium',
      points: 30,
      workspaceId: 'w1',
      createdBy: '2',
      dueDate: new Date('2026-01-25'),
      submissions: [
        { userId: '1', submittedAt: new Date('2026-01-20'), status: 'completed' },
      ],
      createdAt: new Date('2026-01-15'),
    },
  ]);

  const [quizzes, setQuizzes] = useState<Quiz[]>([
    {
      id: 'q1',
      title: 'Calculus Derivatives Quiz',
      description: 'Test your knowledge on basic derivatives',
      questions: [
        {
          id: 'qq1',
          question: 'What is the derivative of x²?',
          options: ['x', '2x', 'x²', '2'],
          correctAnswer: 1,
        },
        {
          id: 'qq2',
          question: 'What is the derivative of sin(x)?',
          options: ['cos(x)', '-cos(x)', 'sin(x)', 'tan(x)'],
          correctAnswer: 0,
        },
      ],
      workspaceId: 'w1',
      createdBy: '1',
      timeLimit: 15,
      points: 20,
      createdAt: new Date('2026-01-18'),
    },
  ]);

  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);

  const [studyRooms, setStudyRooms] = useState<StudyRoom[]>([
    {
      id: 'sr1',
      name: 'Math Study Group',
      createdBy: '1',
      participants: ['1', '2'],
      meetingLink: 'https://zoom.us/j/987654321',
      whiteboardEnabled: true,
      chatEnabled: true,
      workspaceId: 'w1',
      status: 'active',
      createdAt: new Date('2026-01-21T10:00:00'),
    },
  ]);

  const [workspaces, setWorkspaces] = useState<Workspace[]>([
    {
      id: 'w1',
      name: 'Advanced Mathematics',
      description: 'Study group for Calculus and Linear Algebra',
      createdBy: '1',
      members: ['1', '2', '3'],
      assignments: ['a1'],
      quizzes: ['q1'],
      documents: [],
      createdAt: new Date('2026-01-10'),
    },
  ]);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg1',
      content: 'Hey everyone! Ready for the study session tomorrow?',
      senderId: '1',
      workspaceId: 'w1',
      timestamp: new Date('2026-01-21T09:00:00'),
      reactions: [{ emoji: '👍', userId: '2' }],
      mentions: [],
    },
  ]);

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 'n1',
      type: 'meeting',
      title: 'Meeting Reminder',
      message: 'Calculus Study Session starts in 1 hour',
      read: false,
      timestamp: new Date('2026-01-21T13:00:00'),
    },
    {
      id: 'n2',
      type: 'achievement',
      title: 'New Medal Earned!',
      message: 'You earned the "Quiz Master" medal!',
      read: false,
      timestamp: new Date('2026-01-20T15:30:00'),
    },
  ]);

  const [documents, setDocuments] = useState<Document[]>([]);

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  // Update leaderboard when users change
  useEffect(() => {
    const sorted = [...users]
      .sort((a, b) => b.points - a.points)
      .map((user, index) => ({
        userId: user.id,
        username: user.username,
        avatar: user.avatar,
        points: user.points,
        level: user.level,
        streak: user.streak,
        completedTasks: assignments.filter(a => 
          a.submissions.some(s => s.userId === user.id && s.status === 'completed')
        ).length,
        rank: index + 1,
      }));
    setLeaderboard(sorted);
  }, [users, assignments]);

  const login = (username: string, password: string): boolean => {
    const user = users.find(u => u.username === username);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const signup = (username: string, email: string, password: string): boolean => {
    if (users.some(u => u.username === username || u.email === email)) {
      return false;
    }
    const newUser: User = {
      id: `user_${Date.now()}`,
      username,
      email,
      points: 0,
      level: 1,
      streak: 0,
      medals: [],
      createdAt: new Date(),
    };
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
    return true;
  };

  const addMeeting = (meeting: Omit<Meeting, 'id'>) => {
    const newMeeting: Meeting = {
      ...meeting,
      id: `mt_${Date.now()}`,
    };
    setMeetings([...meetings, newMeeting]);
    
    // Add notification
    const notification: Notification = {
      id: `n_${Date.now()}`,
      type: 'meeting',
      title: 'New Meeting Created',
      message: `Meeting "${meeting.title}" scheduled`,
      read: false,
      timestamp: new Date(),
    };
    setNotifications([...notifications, notification]);
  };

  const updateMeeting = (id: string, updates: Partial<Meeting>) => {
    setMeetings(meetings.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteMeeting = (id: string) => {
    setMeetings(meetings.filter(m => m.id !== id));
  };

  const addAssignment = (assignment: Omit<Assignment, 'id'>) => {
    const newAssignment: Assignment = {
      ...assignment,
      id: `a_${Date.now()}`,
    };
    setAssignments([...assignments, newAssignment]);
  };

  const submitAssignment = (assignmentId: string, fileUrl?: string) => {
    if (!currentUser) return;
    
    setAssignments(assignments.map(a => {
      if (a.id === assignmentId) {
        return {
          ...a,
          submissions: [
            ...a.submissions,
            {
              userId: currentUser.id,
              submittedAt: new Date(),
              fileUrl,
              status: 'completed' as const,
            },
          ],
        };
      }
      return a;
    }));

    // Award points
    const assignment = assignments.find(a => a.id === assignmentId);
    if (assignment) {
      addPoints(assignment.points, `Completed ${assignment.title}`);
    }
  };

  const addQuiz = (quiz: Omit<Quiz, 'id'>) => {
    const newQuiz: Quiz = {
      ...quiz,
      id: `q_${Date.now()}`,
    };
    setQuizzes([...quizzes, newQuiz]);
  };

  const submitQuizAttempt = (attempt: Omit<QuizAttempt, 'id'>) => {
    const newAttempt: QuizAttempt = {
      ...attempt,
      id: `qa_${Date.now()}`,
    };
    setQuizAttempts([...quizAttempts, newAttempt]);

    // Award points based on score
    const quiz = quizzes.find(q => q.id === attempt.quizId);
    if (quiz) {
      const earnedPoints = Math.floor((attempt.score / 100) * quiz.points);
      addPoints(earnedPoints, `Quiz: ${quiz.title}`);
    }
  };

  const createStudyRoom = (room: Omit<StudyRoom, 'id'>) => {
    const newRoom: StudyRoom = {
      ...room,
      id: `sr_${Date.now()}`,
    };
    setStudyRooms([...studyRooms, newRoom]);
  };

  const joinStudyRoom = (roomId: string) => {
    if (!currentUser) return;
    setStudyRooms(studyRooms.map(room => {
      if (room.id === roomId && !room.participants.includes(currentUser.id)) {
        return { ...room, participants: [...room.participants, currentUser.id] };
      }
      return room;
    }));
  };

  const leaveStudyRoom = (roomId: string) => {
    if (!currentUser) return;
    setStudyRooms(studyRooms.map(room => {
      if (room.id === roomId) {
        return { ...room, participants: room.participants.filter(p => p !== currentUser.id) };
      }
      return room;
    }));
  };

  const createWorkspace = (workspace: Omit<Workspace, 'id'>) => {
    const newWorkspace: Workspace = {
      ...workspace,
      id: `w_${Date.now()}`,
    };
    setWorkspaces([...workspaces, newWorkspace]);
  };

  const joinWorkspace = (workspaceId: string) => {
    if (!currentUser) return;
    setWorkspaces(workspaces.map(w => {
      if (w.id === workspaceId && !w.members.includes(currentUser.id)) {
        return { ...w, members: [...w.members, currentUser.id] };
      }
      return w;
    }));
  };

  const sendMessage = (message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...message,
      id: `msg_${Date.now()}`,
      timestamp: new Date(),
    };
    setMessages([...messages, newMessage]);
    
    // Award 1 point (max 10/day)
    addPoints(1, 'Community chat participation');
  };

  const addPoints = (points: number, reason: string) => {
    if (!currentUser) return;
    
    setUsers(users.map(u => {
      if (u.id === currentUser.id) {
        const newPoints = u.points + points;
        const newLevel = Math.floor(newPoints / 50) + 1;
        
        // Check for level up
        if (newLevel > u.level) {
          const levelUpNotification: Notification = {
            id: `n_${Date.now()}_levelup`,
            type: 'achievement',
            title: 'Level Up!',
            message: `You reached level ${newLevel}!`,
            read: false,
            timestamp: new Date(),
          };
          setNotifications(prev => [...prev, levelUpNotification]);
        }
        
        return { ...u, points: newPoints, level: newLevel };
      }
      return u;
    }));

    // Update current user
    setCurrentUser(prev => {
      if (!prev) return prev;
      const newPoints = prev.points + points;
      const newLevel = Math.floor(newPoints / 50) + 1;
      return { ...prev, points: newPoints, level: newLevel };
    });

    // Add notification
    const notification: Notification = {
      id: `n_${Date.now()}`,
      type: 'achievement',
      title: 'Points Earned',
      message: `+${points} points: ${reason}`,
      read: false,
      timestamp: new Date(),
    };
    setNotifications(prev => [...prev, notification]);
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications(notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    ));
  };

  const uploadDocument = (doc: Omit<Document, 'id'>) => {
    const newDoc: Document = {
      ...doc,
      id: `doc_${Date.now()}`,
    };
    setDocuments([...documents, newDoc]);
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      meetings,
      assignments,
      quizzes,
      studyRooms,
      workspaces,
      messages,
      notifications,
      documents,
      quizAttempts,
      leaderboard,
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
      createStudyRoom,
      joinStudyRoom,
      leaveStudyRoom,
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
