# ⚡ QUICK REFERENCE - SUPABASE CONNECTION

## 🚀 Quick Start (3 Steps)

### Step 1: Deploy Schema (2 min)
```sql
1. Supabase Dashboard → SQL Editor
2. Paste: DATABASE_SCHEMA.sql
3. Click Run
```

### Step 2: Enable Real-time (1 min)
```
Database → Replication
Enable: messages, assignments, meetings, 
        notifications, quiz_attempts, study_rooms
```

### Step 3: Test (5 min)
```bash
npm run dev
# Try signup → send message → check real-time
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `.env.local` | Credentials |
| `src/lib/supabase.ts` | Client |
| `src/lib/api.ts` | Services |
| `DATABASE_SCHEMA.sql` | Tables |
| `src/context/AppContext.tsx` | State |

---

## 🔗 API Usage

### Auth
```typescript
await signup('email', 'password', 'username');
await login('email', 'password');
await logout();
```

### Messages
```typescript
await sendMessage({
  content: 'Hello!',
  senderId: userId,
  workspaceId: 'w1',
  reactions: [],
  mentions: [],
});
```

### Assignments
```typescript
await addAssignment({...});
await submitAssignment(assignmentId);
```

### Points
```typescript
await addPoints(50, 'Reason');
```

---

## ✅ Connected Components

✅ Auth.tsx
✅ Dashboard.tsx
✅ Chat.tsx (Real-time)
✅ Profile.tsx (Real-time)
✅ Assignments.tsx
✅ Quizzes.tsx
✅ MeetingRooms.tsx
✅ StudyRooms.tsx
✅ Workspaces.tsx
✅ FriendsList.tsx

---

## 🎯 What's Real-time?

⚡ Messages
⚡ Assignments
⚡ Meetings
⚡ Notifications
⚡ Profile updates
⚡ Quiz attempts

---

## 🔒 Security

✓ Email auth
✓ Password hashing
✓ Session tokens
✓ RLS policies
✓ User data isolation

---

## 📊 Database Tables (14)

users | workspaces | workspace_members | assignments | submissions | meetings | meeting_attendees | quizzes | quiz_attempts | study_rooms | study_room_members | messages | notifications | peer_connections | documents

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| No auth working | Check .env.local |
| Messages not appearing | Enable real-time |
| Permission denied | Check RLS policies |
| Data not persisting | Check schema deployed |
| Slow queries | Check indexes |

---

## 📚 Docs

[Supabase Docs](https://supabase.com/docs)
[Real-time Guide](https://supabase.com/docs/guides/realtime)
[RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)

---

**Status: ✅ READY TO DEPLOY**
