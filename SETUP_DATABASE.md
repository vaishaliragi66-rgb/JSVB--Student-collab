# 🚀 Supabase Database Setup Guide

## Quick Start

Your StudyHub app needs a database schema to work. Follow these steps to set it up:

## Step 1: Open Supabase Console
1. Go to https://app.supabase.com
2. Sign in with your account
3. Select the project: **ffbczilqawfpzmfludqe**
4. Click on **SQL Editor** in the left sidebar

## Step 2: Run the SQL Setup

Copy and paste **ALL** the SQL code below into the SQL Editor, then click **Execute**:

```sql
-- ============================================
-- 1. CREATE USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255),
  avatar_url VARCHAR(500),
  bio TEXT,
  level INT DEFAULT 1,
  points INT DEFAULT 0,
  study_hours INT DEFAULT 0,
  completed_assignments INT DEFAULT 0,
  completed_quizzes INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 2. CREATE PEER CONNECTIONS TABLE (Friends)
-- ============================================
CREATE TABLE IF NOT EXISTS peer_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id_a UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_id_b UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending', -- pending, accepted, blocked
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT no_self_connection CHECK (user_id_a != user_id_b)
);

-- ============================================
-- 3. CREATE NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL, -- friend_request, assignment_due, quiz_available, etc
  from_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 4. CREATE MEETINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  host_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  meeting_type VARCHAR(50), -- study_session, group_chat, tutoring, etc
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  meeting_url VARCHAR(500),
  max_participants INT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 5. CREATE WORKSPACES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 6. CREATE WORKSPACE MEMBERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS workspace_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) DEFAULT 'member', -- owner, admin, member
  joined_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 7. CREATE ASSIGNMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  due_date TIMESTAMP,
  points INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 8. CREATE SUBMISSIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  submitted_at TIMESTAMP DEFAULT NOW(),
  grade INT,
  feedback TEXT
);

-- ============================================
-- 9. CREATE QUIZZES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  time_limit_minutes INT,
  total_points INT DEFAULT 100,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 10. CREATE QUIZ ATTEMPTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score INT,
  completed_at TIMESTAMP,
  started_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 11. CREATE STUDY ROOMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS study_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_public BOOLEAN DEFAULT TRUE,
  subject VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 12. CREATE STUDY ROOM MEMBERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS study_room_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  study_room_id UUID NOT NULL REFERENCES study_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 13. CREATE MESSAGES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
  room_id UUID REFERENCES study_rooms(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- 14. CREATE DOCUMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  content TEXT,
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX idx_users_auth_id ON users(auth_id);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_peer_connections_users ON peer_connections(user_id_a, user_id_b);
CREATE INDEX idx_peer_connections_status ON peer_connections(status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_meetings_host_id ON meetings(host_id);
CREATE INDEX idx_workspaces_owner_id ON workspaces(owner_id);
CREATE INDEX idx_workspace_members_workspace_id ON workspace_members(workspace_id);
CREATE INDEX idx_workspace_members_user_id ON workspace_members(user_id);
CREATE INDEX idx_assignments_assigned_by ON assignments(assigned_by);
CREATE INDEX idx_submissions_assignment_id ON submissions(assignment_id);
CREATE INDEX idx_submissions_student_id ON submissions(student_id);
CREATE INDEX idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);
CREATE INDEX idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX idx_study_room_members_study_room_id ON study_room_members(study_room_id);
CREATE INDEX idx_study_room_members_user_id ON study_room_members(user_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_room_id ON messages(room_id);
CREATE INDEX idx_documents_created_by ON documents(created_by);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE peer_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- ============================================
-- USERS TABLE POLICIES
-- ============================================
CREATE POLICY "read users" ON users FOR SELECT USING (true);
CREATE POLICY "insert own user" ON users FOR INSERT WITH CHECK (auth.uid() = auth_id);
CREATE POLICY "update own user" ON users FOR UPDATE USING (auth.uid() = auth_id);

-- ============================================
-- PEER CONNECTIONS TABLE POLICIES
-- ============================================
CREATE POLICY "Users can view peer connections" ON peer_connections FOR SELECT USING (
  auth.uid()::text IN (SELECT COALESCE(auth_id::text, '') FROM users WHERE users.id = peer_connections.user_id_a OR users.id = peer_connections.user_id_b)
);
CREATE POLICY "Users can manage their own connections" ON peer_connections FOR ALL USING (
  auth.uid()::text IN (SELECT COALESCE(auth_id::text, '') FROM users WHERE users.id = peer_connections.user_id_a)
);

-- ============================================
-- NOTIFICATIONS TABLE POLICIES
-- ============================================
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (
  auth.uid()::text IN (SELECT COALESCE(auth_id::text, '') FROM users WHERE users.id = notifications.user_id)
);
CREATE POLICY "Users can insert notifications for themselves" ON notifications FOR INSERT WITH CHECK (
  auth.uid()::text IN (SELECT COALESCE(auth_id::text, '') FROM users WHERE users.id = notifications.user_id)
);

-- ============================================
-- MESSAGES TABLE POLICIES
-- ============================================
CREATE POLICY "Users can view messages" ON messages FOR SELECT USING (true);
CREATE POLICY "Users can insert messages" ON messages FOR INSERT WITH CHECK (
  auth.uid()::text IN (SELECT COALESCE(auth_id::text, '') FROM users WHERE users.id = messages.sender_id)
);

-- ============================================
-- STUDY ROOMS TABLE POLICIES
-- ============================================
CREATE POLICY "Anyone can view public study rooms" ON study_rooms FOR SELECT USING (is_public = true);
CREATE POLICY "Users can create study rooms" ON study_rooms FOR INSERT WITH CHECK (
  auth.uid()::text IN (SELECT COALESCE(auth_id::text, '') FROM users WHERE users.id = study_rooms.created_by)
);

-- ============================================
-- MEETINGS TABLE POLICIES
-- ============================================
CREATE POLICY "Anyone can view meetings" ON meetings FOR SELECT USING (true);
CREATE POLICY "Hosts can manage their meetings" ON meetings FOR ALL USING (
  auth.uid()::text IN (SELECT COALESCE(auth_id::text, '') FROM users WHERE users.id = meetings.host_id)
);

-- ============================================
-- FUNCTION AND TRIGGER FOR AUTO PROFILE CREATION
-- ============================================
-- Create a function that handles new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (auth_id, email, username, level, points, study_hours, completed_assignments, completed_quizzes, created_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', NEW.email),
    1,
    0,
    0,
    0,
    0,
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger to automatically create user profile when new user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

## Step 3: Verify Success

You should see **✓ Success** messages for all 14 CREATE TABLE statements plus the trigger creation message.

## Step 4: Start Using the App

1. Close and reopen your app, or refresh the browser
2. Try to sign up with a new account
   - Sign up automatically creates your profile in the database
   - Supabase securely stores your password in auth.users
3. Test the features:
   - Create a profile
   - Add friends
   - Send messages
   - Create meetings

## How the Auth Flow Works

### 📝 Sign Up:
1. You enter email, username, password, and confirm password
2. App calls `supabase.auth.signUp()` with username in user metadata
3. Supabase creates an entry in `auth.users` with hashed password
4. Automatically triggers `handle_new_user()` function
5. Function creates your profile in `public.users` table
6. You receive verification email
7. After confirming email, you can log in

### 🔐 Login:
1. You enter email and password
2. App calls `supabase.auth.signInWithPassword()`
3. Supabase validates credentials securely
4. App fetches your profile from `public.users` using your auth_id
5. You're logged in and can use all features

### 🔒 Security:
- **Passwords**: Stored securely by Supabase Auth (you never see them)
- **Auth ID**: Connects your auth account to your profile
- **Row Level Security**: Only you can modify your own data
- **Trigger**: Auto-creates profile so you never have to manually insert users

## Troubleshooting

### ⚠️ If you see "Email not confirmed" error when logging in:
**THIS IS THE MOST COMMON ISSUE** - You must disable email verification in Supabase:

1. Go to https://app.supabase.com → Select your project
2. Click **Authentication** → **Providers** → **Email**
3. **Uncheck "Confirm email"** ✓
4. Click **Save**
5. **Refresh your app** and try logging in again

This allows users to sign up and log in immediately without waiting for email confirmation (perfect for development).

### If you see "table already exists" errors:
- That's fine! It means the tables were already created. Just continue.

### If you see "permission denied" errors:
- You may need to be the project owner to run SQL
- Contact your Supabase project owner

### If you see "Trigger already exists" errors:
- That's fine! The trigger is already active. Continue.

### If the app still shows errors after running SQL:
1. Refresh the browser (Ctrl+R or Cmd+R)
2. Check the browser console (F12 → Console tab) for detailed errors
3. Make sure you're signed in to the correct Supabase project
4. Wait 30 seconds - sometimes Supabase takes time to sync changes

## Database Structure

Your StudyHub app now has 14 tables:
- **users** - User profiles (linked to auth via auth_id)
- **peer_connections** - Friend relationships  
- **notifications** - User notifications
- **meetings** - Study sessions and meetings
- **workspaces** - Collaborative spaces
- **workspace_members** - Workspace participation
- **assignments** - Assignment management
- **submissions** - Student submissions
- **quizzes** - Quiz creation and tracking
- **quiz_attempts** - Quiz responses
- **study_rooms** - Study group rooms
- **study_room_members** - Room participation
- **messages** - Messaging between users
- **documents** - Collaborative documents

All tables have proper indexes for performance and Row Level Security for data protection.

## Next Steps

After setup is complete, you can:
1. Create an account in the app
2. Complete your profile
3. Add friends
4. Create study sessions
5. Invite others to collaborate

Happy studying! 📚
