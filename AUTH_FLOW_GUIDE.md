# 🔐 Authentication Flow Guide

## Overview

Your StudyHub app now uses **Supabase Authentication** with a secure trigger-based profile creation system. This document explains how the entire flow works.

---

## 📋 The Complete Auth Flow

### 1️⃣ Sign Up Process

```
User enters email, username, password, confirm password
         ↓
Frontend validates (email format, password length, match)
         ↓
Calls: supabase.auth.signUp() with username in metadata
         ↓
Supabase Auth creates entry in auth.users table
- Stores hashed password securely
- Stores username in user_meta_data
- Returns user ID (auth_id)
         ↓
Trigger: handle_new_user() automatically fires
         ↓
Creates profile in public.users table:
- auth_id = user's auth ID
- email = user's email
- username = from metadata
- level = 1 (default)
- points = 0 (default)
- created_at = now
         ↓
Success! User gets verification email
         ↓
User verifies email → Can now login
```

### 2️⃣ Login Process

```
User enters email, password
         ↓
Frontend validates (email format, password required)
         ↓
Calls: supabase.auth.signInWithPassword()
         ↓
Supabase Auth validates password against auth.users
         ↓
If valid: returns session with user ID
         ↓
Frontend fetches profile from public.users
Query: WHERE auth_id = user.id
         ↓
App context stores profile data
         ↓
User is logged in and can access all features
```

### 3️⃣ Logout Process

```
User clicks logout
         ↓
Calls: supabase.auth.signOut()
         ↓
Clears session
         ↓
App context resets
         ↓
User returned to login page
```

---

## 🔑 Key Components

### Authentication Tables

**`auth.users` (Managed by Supabase):**
- `id` - Unique user identifier (auth_id)
- `email` - User email
- `encrypted_password` - Securely hashed password
- `raw_user_meta_data` - JSON with username and other metadata
- `confirmed_at` - When email was verified
- `created_at` - Account creation time

**`public.users` (Your App):**
- `auth_id` - Links to auth.users.id (foreign key)
- `email` - Copy of user email
- `username` - User's chosen username
- `level` - User level (1, 2, 3, etc.)
- `points` - User's points/score
- `avatar_url` - Profile picture
- `bio` - User biography
- `study_hours` - Total study time
- `completed_assignments` - Count
- `completed_quizzes` - Count
- `created_at` - When profile was created

### The Magic Trigger

**`handle_new_user()` Function:**
```sql
CREATE FUNCTION public.handle_new_user()
RETURNS TRIGGER
```

This function:
1. Listens for new rows in `auth.users`
2. Automatically extracts username from metadata
3. Creates corresponding row in `public.users`
4. Links them via `auth_id` foreign key

**`on_auth_user_created` Trigger:**
```sql
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user()
```

This runs the function every time someone signs up.

---

## 💻 Code Implementation

### Sign Up (Frontend)

**File:** `src/components/Auth.tsx`

```tsx
// User submits signup form
const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Validate
  if (password !== confirmPassword) {
    showError('Passwords do not match');
    return;
  }
  
  // Call signup
  try {
    await signup(email, password, username);
    showToast('Signup successful! Check email to verify.');
    setMode('login');
  } catch (error) {
    showError(error.message);
  }
};
```

### Sign Up (API)

**File:** `src/lib/api.ts`

```typescript
signup: async (email: string, password: string, username: string) => {
  // Use Supabase auth
  const { data: user, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username }, // Store username as metadata
    },
  });

  if (authError) throw authError;

  // The trigger will automatically create the profile!
  return user;
}
```

### Login (API)

**File:** `src/lib/api.ts`

```typescript
login: async (email: string, password: string) => {
  // Authenticate
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  
  // Fetch profile from public.users
  if (data.user?.id) {
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('auth_id', data.user.id) // Link via auth_id!
      .single();
    
    return { ...data, profile };
  }
  
  return data;
}
```

### Get User Profile

**File:** `src/lib/api.ts`

```typescript
getUserProfile: async (userId: string) => {
  // userId is the auth_id
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('auth_id', userId) // Query by auth_id
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // No profile found - trigger hasn't run yet
      return null;
    }
    throw error;
  }
  return data;
}
```

---

## 🔒 Security Features

### 1. Password Security
- ✅ Passwords stored **hashed** by Supabase Auth
- ✅ You never see the password in your code
- ✅ Hashing algorithm: bcrypt (industry standard)
- ✅ Minimum 6 characters enforced

### 2. Data Isolation
- ✅ Row Level Security (RLS) policies
- ✅ Users can only see their own data
- ✅ Admin operations protected

### 3. Email Verification
- ✅ Sign up requires email confirmation
- ✅ User receives verification email
- ✅ Can't login until email verified

### 4. Foreign Key Constraints
- ✅ `auth_id` in `public.users` references `auth.users`
- ✅ Can't have orphaned profiles
- ✅ Deleting auth account deletes profile

---

## 🛠️ Setup Requirements

### Database Setup

You must run the SQL from `SETUP_DATABASE.md` which includes:

1. Create `public.users` table
2. Create `handle_new_user()` function
3. Create `on_auth_user_created` trigger
4. Enable Row Level Security

### Environment Setup

File: `.env.local`

```
VITE_SUPABASE_URL=https://ffbczilqawfpzmfludqe.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

### Supabase Settings

In your Supabase dashboard:

1. **Auth > Settings > Email Templates**
   - Configure verification email (optional)

2. **Auth > Settings > Auth Providers**
   - Email/Password should be enabled

3. **Auth > Settings > Security**
   - Verify password requirements match (6+ chars)

---

## 🐛 Troubleshooting

### Problem: "User already exists"
**Cause:** Account already created
**Fix:** Try logging in instead of signing up

### Problem: "Email verification required"
**Cause:** Email not yet verified
**Fix:** Check email inbox for verification link

### Problem: "Table does not exist"
**Cause:** Database schema not created
**Fix:** Run all SQL from `SETUP_DATABASE.md`

### Problem: "Profile not found after login"
**Cause:** Trigger hasn't created profile yet (rare)
**Fix:** 
1. Log out
2. Log in again (profile should exist now)
3. If still fails, check database with: `SELECT * FROM public.users WHERE email = 'your_email';`

### Problem: "Invalid email or password"
**Cause:** User doesn't exist or password is wrong
**Fix:** Double-check email and password

### Problem: "Password must be at least 6 characters"
**Cause:** Password too short
**Fix:** Use password with 6+ characters

---

## 📊 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend (React)                       │
│  src/components/Auth.tsx - Login/Signup Forms           │
└─────────────────────────────────────────────────────────┘
                         ↓
         ┌───────────────────────────────────┐
         │  AppContext (src/context/)        │
         │  - login()                        │
         │  - signup()                       │
         │  - currentUser state              │
         └───────────────────────────────────┘
                         ↓
         ┌───────────────────────────────────┐
         │  API Services (src/lib/api.ts)    │
         │  - authService.login()            │
         │  - authService.signup()           │
         │  - usersService.getUserProfile()  │
         └───────────────────────────────────┘
                         ↓
    ┌────────────────────────────────────────────────┐
    │  Supabase Client (src/lib/supabase.ts)        │
    │  - supabase.auth.signUp()                    │
    │  - supabase.auth.signInWithPassword()        │
    │  - supabase.from('users').select()           │
    └────────────────────────────────────────────────┘
                         ↓
    ┌────────────────────────────────────────────────┐
    │         Supabase Backend (PostgreSQL)         │
    │  ┌──────────────────────────────────────────┐ │
    │  │  auth.users (Auth JWT tokens, passwords)│ │
    │  │  - Managed by Supabase Auth             │ │
    │  └──────────────────────────────────────────┘ │
    │                    ↕ trigger                   │
    │  ┌──────────────────────────────────────────┐ │
    │  │  public.users (User profiles)           │ │
    │  │  - Username, level, points, etc         │ │
    │  └──────────────────────────────────────────┘ │
    │                                                │
    │  Trigger: on_auth_user_created               │
    │  Function: handle_new_user()                 │
    └────────────────────────────────────────────────┘
```

---

## ✅ Testing the Auth Flow

### Test Sign Up
1. Go to app, click "Sign Up"
2. Enter:
   - Email: test1@example.com
   - Username: testuser1
   - Password: password123
   - Confirm: password123
3. See "Signup successful!" message
4. Check Supabase dashboard - new user should appear in `auth.users`
5. Check `public.users` table - profile should be auto-created with trigger

### Test Email Verification
1. Check your email inbox
2. Click verification link
3. Now you can login

### Test Login
1. Click "Login"
2. Enter email and password
3. Should see profile load and redirect to dashboard

### Test Logout
1. In app, click logout
2. Should return to login page

---

## 📚 Related Files

- **[SETUP_DATABASE.md](SETUP_DATABASE.md)** - Complete SQL setup
- **[src/components/Auth.tsx](src/components/Auth.tsx)** - Authentication UI
- **[src/lib/api.ts](src/lib/api.ts)** - API service functions
- **[src/lib/supabase.ts](src/lib/supabase.ts)** - Supabase client setup
- **[src/context/AppContext.tsx](src/context/AppContext.tsx)** - Global state

---

## 🎯 Key Takeaways

1. **Passwords are safe** - Supabase Auth handles hashing
2. **Profiles auto-created** - Trigger does the work
3. **Query by auth_id** - Always link `public.users` to `auth.users` via this field
4. **Email verification required** - Users can't login until verified
5. **RLS protects data** - Users can only access their own data

Happy authenticating! 🚀
