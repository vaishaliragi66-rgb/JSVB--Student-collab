export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  points: number;
  level: number;
  streak: number;
  medals: Medal[];
  createdAt: Date;
}

export interface Meeting {
  id: string;
  title: string;
  description: string;
  meetingType: 'zoom' | 'google-meet' | 'teams' | 'other';
  meetingLink: string;
  scheduledTime: Date;
  createdBy: string;
  invitedPeers: string[];
  acceptedPeers: string[];
  reminderEnabled: boolean;
  status: 'upcoming' | 'in-progress' | 'completed';
  workspaceId?: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  workspaceId: string;
  createdBy: string;
  dueDate: Date;
  submissions: Submission[];
  createdAt: Date;
}

export interface Submission {
  userId: string;
  submittedAt: Date;
  fileUrl?: string;
  status: 'pending' | 'completed';
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  workspaceId: string;
  createdBy: string;
  timeLimit?: number; // in minutes
  points: number;
  createdAt: Date;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  answers: number[];
  score: number;
  completedAt: Date;
  timeSpent: number; // in seconds
}

export interface StudyRoom {
  id: string;
  name: string;
  createdBy: string;
  participants: string[];
  meetingLink?: string;
  whiteboardEnabled: boolean;
  chatEnabled: boolean;
  workspaceId?: string;
  status: 'active' | 'ended';
  createdAt: Date;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  members: string[];
  assignments: string[];
  quizzes: string[];
  documents: string[];
  createdAt: Date;
}

export interface Message {
  id: string;
  content: string;
  senderId: string;
  workspaceId?: string;
  studyRoomId?: string;
  timestamp: Date;
  reactions: Reaction[];
  mentions: string[];
}

export interface Reaction {
  emoji: string;
  userId: string;
}

export interface Medal {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: Date;
}

export interface Document {
  id: string;
  name: string;
  fileUrl: string;
  uploadedBy: string;
  workspaceId: string;
  uploadedAt: Date;
  size: number;
  type: string;
}

export interface Notification {
  id: string;
  type: 'assignment' | 'quiz' | 'meeting' | 'achievement' | 'message' | 'leaderboard';
  title: string;
  message: string;
  read: boolean;
  timestamp: Date;
  actionUrl?: string;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  avatar?: string;
  points: number;
  level: number;
  streak: number;
  completedTasks: number;
  rank: number;
}
