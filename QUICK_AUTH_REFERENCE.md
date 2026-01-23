# ⚡ Quick Reference - Auth System

## 3-Step Setup

### Step 1: Database Setup (5 min)
```
1. Open https://app.supabase.com
2. Select your project (ffbczilqawfpzmfludqe)
3. Go to SQL Editor
4. Copy ALL SQL from SETUP_DATABASE.md
5. Click Execute
6. Wait for ✓ Success on all statements
```

### Step 2: Test Signup
```
1. Open http://localhost:3000
2. Click "Sign Up"
3. Enter: email, username, password, confirm
4. See "Signup successful!" message
5. Check email for verification link
6. Click link to verify
```

### Step 3: Test Login
```
1. Go back to app
2. Click "Login"
3. Enter verified email + password
4. See dashboard
5. Done! 🎉
```

---

## Key Concepts

### The Trigger (Magic ✨)
When you sign up:
1. `supabase.auth.signUp()` creates auth user
2. Trigger fires automatically
3. Profile auto-created in `public.users`
4. You don't need to do anything!

### Linking Auth to Profile
- Supabase creates unique `id` for auth user
- We call this `auth_id` in our `public.users` table
- Always query: `WHERE auth_id = user.id`

### Password Security
- Supabase stores hashed passwords
- You never see the password
- Even if database is hacked, passwords are safe
- Using bcrypt algorithm (industry standard)

---

## Database Schema

```
auth.users (Supabase Auth)
├── id ← Save this as auth_id
├── email
├── password (hashed)
└── metadata {username}
        ↓ [TRIGGER]
   ↓
public.users (Your App)
├── auth_id ← Links to auth.users.id
├── email
├── username
├── level, points, avatar
└── bio, study_hours
```

---

## Code Flow

### Sign Up
```typescript
Auth.tsx (form)
    ↓
AppContext.signup()
    ↓
authService.signup()
    ↓
supabase.auth.signUp({
  email, password,
  options: { data: { username } }
})
    ↓
Supabase creates auth user
    ↓
TRIGGER: handle_new_user()
    ↓
Profile auto-created ✓
```

### Login
```typescript
Auth.tsx (form)
    ↓
AppContext.login()
    ↓
authService.login()
    ↓
supabase.auth.signInWithPassword({ email, password })
    ↓
Fetch profile:
supabase.from('users').select('*').eq('auth_id', user.id)
    ↓
AppContext stores profile
    ↓
User logged in ✓
```

---

## Common Tasks

### Check if trigger worked
```sql
-- In Supabase SQL Editor
SELECT * FROM public.users WHERE email = 'test@example.com';

-- Should show: auth_id, email, username, level, points, etc.
```

### Reset a user (delete and recreate)
```sql
-- Delete the auth user (from Supabase dashboard Auth page)
-- This cascades and deletes public.users profile automatically
```

### View all users
```sql
SELECT id, auth_id, username, email, level, points 
FROM public.users 
ORDER BY points DESC;
```

### Check user metadata
```sql
SELECT id, email, raw_user_meta_data 
FROM auth.users;
```

---

## Errors & Fixes

| Error | Fix |
|-------|-----|
| "User already exists" | Email registered. Try Login. |
| "Email verification required" | Verify email first. Check inbox. |
| "Profile not found" | Check database schema created. |
| "Table does not exist" | Run SETUP_DATABASE.md SQL. |
| "Invalid credentials" | Check email/password spelling. |
| "Trigger already exists" | OK! Means setup already done. |

---

## Files to Know

| File | Purpose |
|------|---------|
| `SETUP_DATABASE.md` | SQL setup (run in Supabase) |
| `AUTH_FLOW_GUIDE.md` | Complete documentation |
| `AUTH_FIXES_COMPLETE.md` | Summary of fixes |
| `src/lib/api.ts` | authService functions |
| `src/components/Auth.tsx` | Login/signup UI |
| `src/context/AppContext.tsx` | Global auth state |

---

## Before & After

### Before (Broken ❌)
- Passwords stored in plain text ❌
- Manual profile creation ❌
- Wrong ID references ❌
- No email verification ❌

### After (Fixed ✅)
- Passwords hashed by Supabase ✅
- Automatic trigger creation ✅
- Correct auth_id linking ✅
- Email verification required ✅

---

## Security Checklist

- ✅ Passwords hashed (bcrypt)
- ✅ Email verification required
- ✅ Row Level Security enabled
- ✅ Foreign key constraints
- ✅ Cascade delete on user removal
- ✅ No plaintext passwords in database
- ✅ No manual password handling in code

---

## Pro Tips

1. **Use the trigger** - Don't manually insert users
2. **Query by auth_id** - Not by regular `id`
3. **Email verification** - Required before login
4. **Check browser console** - F12 for error messages
5. **Refresh after SQL changes** - Sometimes Supabase needs time to sync
6. **Test in Incognito** - Avoids browser cache issues

---

## Quick Test Scenario

```
Signup as: test123@example.com / testuser / mypassword123
Check: auth.users table has entry with username in metadata
Check: public.users table has profile with auth_id linking
Verify email
Login as: test123@example.com / mypassword123
See: Dashboard with profile loaded
Success! ✓
```

---

## Next Steps

1. ✅ Read AUTH_FLOW_GUIDE.md for deep understanding
2. ✅ Run all SQL from SETUP_DATABASE.md
3. ✅ Test signup flow
4. ✅ Test login flow
5. ✅ Test adding friends
6. ✅ Test creating meetings
7. ✅ Deploy! 🚀

---

**Questions?** Check:
- AUTH_FLOW_GUIDE.md - Full documentation
- SETUP_DATABASE.md - SQL reference
- src/lib/api.ts - Implementation details
- Supabase docs: https://supabase.com/docs

**Ready to go!** Run the SQL setup and you're all set. 🎉
