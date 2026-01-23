# Supabase SQL Setup - Create All Tables

Copy and paste ALL of these SQL commands into your Supabase SQL editor to create the required tables.

## IMPORTANT: Run these in order in Supabase Console

1. Go to https://app.supabase.com
2. Select your project
3. Go to SQL Editor
4. Click "New Query"
5. Copy and paste EACH section below, one at a time
6. Click "Run"
7. Wait for success before running the next one

---

## 1. CREATE USERS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  avatar TEXT DEFAULT NULL,
  bio TEXT DEFAULT NULL,
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  streak INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_username ON public.users(username);
```

---

## 2. CREATE PEER CONNECTIONS TABLE (Friendships)

```sql
CREATE TABLE IF NOT EXISTS public.peer_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT no_self_friend CHECK (requester_id != receiver_id),
  UNIQUE(requester_id, receiver_id)
);

CREATE INDEX idx_peer_connections_requester ON public.peer_connections(requester_id);
CREATE INDEX idx_peer_connections_receiver ON public.peer_connections(receiver_id);
CREATE INDEX idx_peer_connections_status ON public.peer_connections(status);
```

---

## 3. CREATE NOTIFICATIONS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'meeting', 'achievement', 'friend_request', 'friend_accepted', etc
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_read ON public.notifications(read);
```

---

## 4. CREATE MEETINGS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT NULL,
  meeting_type TEXT DEFAULT 'zoom', -- 'zoom', 'google-meet', 'teams', 'other'
  meeting_link TEXT NOT NULL,
  scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'upcoming', -- 'upcoming', 'in-progress', 'completed'
  workspace_id UUID DEFAULT NULL,
  reminder_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_meetings_created_by ON public.meetings(created_by);
CREATE INDEX idx_meetings_status ON public.meetings(status);
CREATE INDEX idx_meetings_scheduled_time ON public.meetings(scheduled_time);
```

---

## 5. CREATE WORKSPACES TABLE

```sql
CREATE TABLE IF NOT EXISTS public.workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT DEFAULT NULL,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_workspaces_created_by ON public.workspaces(created_by);
```

---

## 6. CREATE WORKSPACE MEMBERS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.workspace_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member', -- 'admin', 'member'
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(workspace_id, user_id)
);

CREATE INDEX idx_workspace_members_workspace ON public.workspace_members(workspace_id);
CREATE INDEX idx_workspace_members_user ON public.workspace_members(user_id);
```

---

## 7. CREATE ASSIGNMENTS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT NULL,
  difficulty TEXT DEFAULT 'medium', -- 'easy', 'medium', 'hard'
  points INTEGER DEFAULT 10,
  workspace_id UUID DEFAULT NULL REFERENCES public.workspaces(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_assignments_workspace ON public.assignments(workspace_id);
CREATE INDEX idx_assignments_created_by ON public.assignments(created_by);
CREATE INDEX idx_assignments_due_date ON public.assignments(due_date);
```

---

## 8. CREATE SUBMISSIONS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  file_url TEXT DEFAULT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT DEFAULT 'pending', -- 'pending', 'completed'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(assignment_id, user_id)
);

CREATE INDEX idx_submissions_assignment ON public.submissions(assignment_id);
CREATE INDEX idx_submissions_user ON public.submissions(user_id);
```

---

## 9. CREATE QUIZZES TABLE

```sql
CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT NULL,
  workspace_id UUID DEFAULT NULL REFERENCES public.workspaces(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  time_limit INTEGER DEFAULT NULL, -- in minutes
  points INTEGER DEFAULT 20,
  questions JSONB DEFAULT '[]'::jsonb, -- Store questions as JSON
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_quizzes_workspace ON public.quizzes(workspace_id);
CREATE INDEX idx_quizzes_created_by ON public.quizzes(created_by);
```

---

## 10. CREATE QUIZ ATTEMPTS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  answers JSONB DEFAULT '[]'::jsonb,
  score NUMERIC(5,2) DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
  time_spent INTEGER DEFAULT 0, -- in seconds
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_quiz_attempts_quiz ON public.quiz_attempts(quiz_id);
CREATE INDEX idx_quiz_attempts_user ON public.quiz_attempts(user_id);
```

---

## 11. CREATE STUDY ROOMS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.study_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  meeting_link TEXT DEFAULT NULL,
  whiteboard_enabled BOOLEAN DEFAULT TRUE,
  chat_enabled BOOLEAN DEFAULT TRUE,
  workspace_id UUID DEFAULT NULL REFERENCES public.workspaces(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'active', -- 'active', 'ended'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_study_rooms_created_by ON public.study_rooms(created_by);
CREATE INDEX idx_study_rooms_status ON public.study_rooms(status);
```

---

## 12. CREATE STUDY ROOM MEMBERS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.study_room_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.study_rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(room_id, user_id)
);

CREATE INDEX idx_study_room_members_room ON public.study_room_members(room_id);
CREATE INDEX idx_study_room_members_user ON public.study_room_members(user_id);
```

---

## 13. CREATE MESSAGES TABLE

```sql
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  workspace_id UUID DEFAULT NULL REFERENCES public.workspaces(id) ON DELETE SET NULL,
  reactions JSONB DEFAULT '[]'::jsonb,
  mentions JSONB DEFAULT '[]'::jsonb,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_workspace ON public.messages(workspace_id);
CREATE INDEX idx_messages_timestamp ON public.messages(timestamp);
```

---

## 14. CREATE DOCUMENTS TABLE

```sql
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT DEFAULT NULL,
  file_url TEXT NOT NULL,
  owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  workspace_id UUID DEFAULT NULL REFERENCES public.workspaces(id) ON DELETE SET NULL,
  file_type TEXT DEFAULT 'document', -- 'document', 'image', 'video', 'other'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_documents_owner ON public.documents(owner_id);
CREATE INDEX idx_documents_workspace ON public.documents(workspace_id);
```

---

## 15. ENABLE ROW LEVEL SECURITY (RLS)

```sql
-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peer_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
```

---

## 16. CREATE RLS POLICIES FOR USERS TABLE

```sql
-- Users can view all users (for leaderboard, friends, etc)
CREATE POLICY "Users can view all users" ON public.users
  FOR SELECT USING (true);

-- Users can only update their own profile
CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Service role can insert (for signup)
CREATE POLICY "Enable insert for authenticated users" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);
```

---

## 17. CREATE RLS POLICIES FOR NOTIFICATIONS TABLE

```sql
-- Users can only see their own notifications
CREATE POLICY "Users can view their own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert notifications for themselves
CREATE POLICY "Users can create notifications" ON public.notifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own notifications
CREATE POLICY "Users can update their own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);
```

---

## 18. CREATE RLS POLICIES FOR PEER CONNECTIONS TABLE

```sql
-- Users can view peer connections involving them
CREATE POLICY "Users can view their peer connections" ON public.peer_connections
  FOR SELECT USING (
    auth.uid() = requester_id OR auth.uid() = receiver_id
  );

-- Users can create peer connections
CREATE POLICY "Users can create peer connections" ON public.peer_connections
  FOR INSERT WITH CHECK (auth.uid() = requester_id);

-- Users can update peer connections involving them
CREATE POLICY "Users can update their peer connections" ON public.peer_connections
  FOR UPDATE USING (
    auth.uid() = requester_id OR auth.uid() = receiver_id
  );

-- Users can delete peer connections involving them
CREATE POLICY "Users can delete their peer connections" ON public.peer_connections
  FOR DELETE USING (
    auth.uid() = requester_id OR auth.uid() = receiver_id
  );
```

---

## 19. CREATE RLS POLICIES FOR OTHER TABLES

```sql
-- Messages - users can view messages in workspaces they're members of
CREATE POLICY "Users can view messages in their workspaces" ON public.messages
  FOR SELECT USING (
    workspace_id IS NULL OR 
    EXISTS (
      SELECT 1 FROM public.workspace_members 
      WHERE workspace_id = messages.workspace_id 
      AND user_id = auth.uid()
    )
  );

-- Messages - users can insert messages
CREATE POLICY "Users can create messages" ON public.messages
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Workspace Members - users can view members of workspaces they're in
CREATE POLICY "Users can view workspace members" ON public.workspace_members
  FOR SELECT USING (true);

-- Workspace Members - workspace admins can manage members
CREATE POLICY "Workspace admins can manage members" ON public.workspace_members
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.workspace_members wm
      WHERE wm.workspace_id = workspace_members.workspace_id
      AND wm.user_id = auth.uid()
      AND wm.role = 'admin'
    )
  );
```

---

## TROUBLESHOOTING

### If you get "table does not exist" error:
1. Check that you ran ALL the SQL commands above in order
2. Refresh the Supabase page
3. Check the "Tables" section in Supabase to see if tables exist

### If you get "permission denied" error:
1. Make sure RLS policies are created (steps 15-19)
2. Make sure you're logged in to Supabase
3. Try disabling RLS temporarily while testing:
   ```sql
   ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
   -- ... do same for other tables
   ```

### If signup/login still fails:
1. Go to Authentication > Policies in Supabase
2. Make sure "Enable email confirmations" is turned OFF (for development)
3. Go to Authentication > Email Templates
4. Check that SMTP is configured (or disable email verification)

---

## NEXT STEPS

1. Copy and run ALL SQL commands above (one section at a time)
2. Verify tables exist in Supabase Console
3. Try signing up with test account
4. If errors persist, check the Supabase logs
