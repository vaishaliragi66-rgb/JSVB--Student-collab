-- ✅ MEETINGS TABLE SETUP FOR SUPABASE
-- Run these SQL commands in Supabase SQL Editor to set up the meetings table

-- ✅ 1️⃣ CREATE MEETINGS TABLE
CREATE TABLE IF NOT EXISTS public.meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  meeting_type VARCHAR(50) CHECK (meeting_type IN ('zoom', 'google-meet', 'teams', 'other')) DEFAULT 'other',
  meeting_link TEXT NOT NULL,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  invited_peers UUID[] DEFAULT '{}',
  accepted_peers UUID[] DEFAULT '{}',
  reminder_enabled BOOLEAN DEFAULT false,
  status VARCHAR(20) CHECK (status IN ('upcoming', 'in-progress', 'completed')) DEFAULT 'upcoming',
  workspace_id UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ✅ 2️⃣ ENABLE ROW LEVEL SECURITY (REQUIRED)
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

-- ✅ 3️⃣ READ ACCESS POLICY (Students & Teachers)
-- Allows authenticated users to view meetings
CREATE POLICY "Allow authenticated users to read meetings"
ON public.meetings
FOR SELECT
TO authenticated
USING (true);

-- ✅ 4️⃣ INSERT POLICY (Create Meetings)
-- Allows authenticated users (e.g., teachers/admins) to create meetings
CREATE POLICY "Allow authenticated users to create meetings"
ON public.meetings
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by);

-- ✅ 5️⃣ UPDATE POLICY (Creator Only)
-- Only the creator can update a meeting
CREATE POLICY "Allow creator to update meetings"
ON public.meetings
FOR UPDATE
TO authenticated
USING (auth.uid() = created_by)
WITH CHECK (auth.uid() = created_by);

-- ✅ 6️⃣ DELETE POLICY (Creator Only)
-- Only the creator can delete a meeting
CREATE POLICY "Allow creator to delete meetings"
ON public.meetings
FOR DELETE
TO authenticated
USING (auth.uid() = created_by);

-- ✅ 7️⃣ PERFORMANCE INDEX
-- Index for faster queries on scheduled_at timestamp
CREATE INDEX IF NOT EXISTS idx_meetings_scheduled_at
ON public.meetings(scheduled_at);

-- ✅ Optional: Index for created_by for faster filtering
CREATE INDEX IF NOT EXISTS idx_meetings_created_by
ON public.meetings(created_by);

-- ✅ 8️⃣ TEST INSERT (After logging in - auth required)
-- Uncomment and run this to test the table creation
/*
INSERT INTO public.meetings (
  title,
  description,
  meeting_type,
  meeting_link,
  scheduled_at,
  created_by
) VALUES (
  'Weekly Assignment Review',
  'Discussion on pending assignments',
  'google-meet',
  'https://meet.google.com/abc-defg-hij',
  now() + INTERVAL '1 day',
  auth.uid()
);
*/

-- ✅ 9️⃣ VERIFY TABLE EXISTS
SELECT EXISTS (
  SELECT 1 FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'meetings'
) as table_exists;

-- ✅ 🔟 VIEW TABLE STRUCTURE (Optional)
-- Uncomment to view the table structure
/*
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'meetings';
*/
