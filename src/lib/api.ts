import { supabase } from './supabase';
import { User, Meeting, Assignment, Quiz, StudyRoom, Workspace, Message, Notification, Document } from '../types';

// Auth Functions
export const authService = {
  signup: async (email: string, password: string, username: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if (error) throw error;

    // Update username in public.users
    await supabase
      .from("users")
      .update({ username })
      .eq("auth_id", data.user?.id);

    return data;
  },

  login: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },

  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  getCurrentUser: async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session?.user;
  },
};

// Users Functions
export const usersService = {
  getUserProfile: async (userId: string) => {
    try {
      // userId here is the auth_id from Supabase auth
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('auth_id', userId)
        .single();

      if (error) {
        // Ignore AbortErrors - these are from cleanup
        if (error.message?.includes('AbortError')) {
          return null;
        }
        if (error.message.includes('table') || error.message.includes('does not exist')) {
          throw new Error('Database tables not yet created. Please run the SQL setup in Supabase.');
        }
        if (error.code === 'PGRST116') {
          // No rows found - profile doesn't exist yet
          console.warn('User profile not found for auth_id:', userId);
          return null;
        }
        throw error;
      }
      return data;
    } catch (error: any) {
      // Silently handle AbortErrors
      if (error.message?.includes('AbortError')) {
        return null;
      }
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  updateUserProfile: async (userId: string, updates: Partial<User>) => {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  getAllUsers: async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*');

    if (error) {
      if (error.message.includes('table') || error.message.includes('does not exist')) {
        console.warn('Users table not yet created');
        return [];
      }
      throw error;
    }
    return data || [];
  },
};

// Meetings Functions
export const meetingsService = {
  createMeeting: async (meeting: Omit<Meeting, 'id'>) => {
    const { data, error } = await supabase
      .from('meetings')
      .insert([meeting])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  getMeetings: async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .or(`organizer_id.eq.${userId},participants.cs.["${userId}"]`);

      if (error) {
        if (error.message.includes('table') || error.message.includes('does not exist')) {
          console.warn('Meetings table not yet created');
          return [];
        }
        throw error;
      }
      return data || [];
    } catch (error: any) {
      if (error.message?.includes('AbortError')) {
        return [];
      }
      console.warn('Error fetching meetings:', error);
      return [];
    }
  },

  updateMeeting: async (meetingId: string, updates: Partial<Meeting>) => {
    const { data, error } = await supabase
      .from('meetings')
      .update(updates)
      .eq('id', meetingId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  deleteMeeting: async (meetingId: string) => {
    const { error } = await supabase
      .from('meetings')
      .delete()
      .eq('id', meetingId);

    if (error) throw error;
  },
};

// Assignments Functions
export const assignmentsService = {
  createAssignment: async (assignment: Omit<Assignment, 'id'>) => {
    const { data, error } = await supabase
      .from('assignments')
      .insert([assignment])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  getAssignments: async (userId: string) => {
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .or(`instructor_id.eq.${userId},assigned_to.cs.["${userId}"]`);

    if (error) throw error;
    return data;
  },

  submitAssignment: async (assignmentId: string, userId: string, fileUrl: string) => {
    const { data, error } = await supabase
      .from('submissions')
      .insert([
        {
          assignment_id: assignmentId,
          user_id: userId,
          file_url: fileUrl,
          submitted_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};

// Messages Functions
export const messagesService = {
  sendMessage: async (message: Omit<Message, 'id' | 'timestamp'>) => {
    const { data, error } = await supabase
      .from('messages')
      .insert([{ ...message, timestamp: new Date().toISOString() }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  getMessages: async (roomId: string) => {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('room_id', roomId)
      .order('timestamp', { ascending: true });

    if (error) throw error;
    return data;
  },
};

// Documents Functions
export const documentsService = {
  uploadDocument: async (doc: Omit<Document, 'id'>) => {
    const { data, error } = await supabase
      .from('documents')
      .insert([doc])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  getDocuments: async (userId: string) => {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('owner_id', userId);

    if (error) throw error;
    return data;
  },
};
