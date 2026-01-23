# 🎯 Visual Auth System Diagram

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                            │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │              Auth.tsx (Login/Signup Forms)                   │  │
│  │                                                              │  │
│  │  ┌─────────────┐              ┌──────────────┐             │  │
│  │  │   Login     │              │   Sign Up    │             │  │
│  │  ├─────────────┤              ├──────────────┤             │  │
│  │  │ Email       │              │ Email        │             │  │
│  │  │ Password    │              │ Username     │             │  │
│  │  │             │              │ Password     │             │  │
│  │  │ [Login >]   │              │ Confirm Pwd  │             │  │
│  │  │             │              │ [Sign Up >]  │             │  │
│  │  └─────────────┘              └──────────────┘             │  │
│  └──────────────────────────────────────────────────────────────┘  │
│              ↓                                           ↓           │
│     useApp() hook                              useApp() hook        │
│              ↓                                           ↓           │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │              AppContext (src/context/)                       │  │
│  │  ┌────────────┐                              ┌────────────┐ │  │
│  │  │ login()    │                              │ signup()   │ │  │
│  │  └────────────┘                              └────────────┘ │  │
│  │       ↓                                             ↓         │  │
│  │  authService.login()              authService.signup()      │  │
│  └──────────────────────────────────────────────────────────────┘  │
│              ↓                                           ↓           │
└──────────────┼───────────────────────────────────────────┼──────────┘
               ↓                                           ↓
    ┌──────────────────────────────────────────────────────────────┐
    │           API Layer (src/lib/api.ts)                        │
    │                                                             │
    │  authService = {                                          │
    │    login(email, password) {                               │
    │      supabase.auth.signInWithPassword()                   │
    │      fetch profile from public.users                      │
    │      return { user, profile }                             │
    │    },                                                      │
    │                                                             │
    │    signup(email, password, username) {                    │
    │      supabase.auth.signUp() with metadata                 │
    │      // Trigger auto-creates profile                      │
    │      return user                                           │
    │    }                                                        │
    │  }                                                          │
    └──────────────────────────────────────────────────────────────┘
               ↓                                           ↓
    ┌──────────────────────────────────────────────────────────────┐
    │         Supabase Client (src/lib/supabase.ts)             │
    │                                                             │
    │  supabase.auth.signInWithPassword({                        │
    │    email,                                                  │
    │    password                                                │
    │  })                                                         │
    │                   ↕                                        │
    │  supabase.auth.signUp({                                    │
    │    email,                                                  │
    │    password,                                               │
    │    options: { data: { username } }                         │
    │  })                                                         │
    │                   ↕                                        │
    │  supabase.from('users').select('*')                        │
    │    .eq('auth_id', user.id)                                 │
    └──────────────────────────────────────────────────────────────┘
               ↓                                           ↓
    ┌──────────────────────────────────────────────────────────────┐
    │          BACKEND (Supabase PostgreSQL)                    │
    │                                                             │
    │  ┌─────────────────────────────────────────────────────┐   │
    │  │  auth.users (Managed by Supabase Auth)             │   │
    │  ├─────────────────────────────────────────────────────┤   │
    │  │ CREATE TABLE auth.users (                          │   │
    │  │   id UUID PRIMARY KEY                              │   │
    │  │   email VARCHAR UNIQUE                             │   │
    │  │   encrypted_password TEXT  ← HASHED! 🔒           │   │
    │  │   raw_user_meta_data JSON {username}              │   │
    │  │   confirmed_at TIMESTAMP                           │   │
    │  │   created_at TIMESTAMP                             │   │
    │  │ )                                                   │   │
    │  └─────────────────────────────────────────────────────┘   │
    │             ↓ [INSERT trigger fires]                        │
    │  ┌─────────────────────────────────────────────────────┐   │
    │  │  TRIGGER: on_auth_user_created                    │   │
    │  │  FUNCTION: handle_new_user()                      │   │
    │  └─────────────────────────────────────────────────────┘   │
    │             ↓ [Auto-insert profile]                         │
    │  ┌─────────────────────────────────────────────────────┐   │
    │  │  public.users (Your App)                           │   │
    │  ├─────────────────────────────────────────────────────┤   │
    │  │ CREATE TABLE public.users (                         │   │
    │  │   id UUID PRIMARY KEY                              │   │
    │  │   auth_id UUID UNIQUE REFERENCES auth.users(id)   │   │
    │  │                      ↑ LINKS TO AUTH USER         │   │
    │  │   email VARCHAR                                     │   │
    │  │   username VARCHAR UNIQUE                          │   │
    │  │   level INT DEFAULT 1                              │   │
    │  │   points INT DEFAULT 0                             │   │
    │  │   avatar_url VARCHAR                               │   │
    │  │   bio TEXT                                          │   │
    │  │   study_hours INT DEFAULT 0                        │   │
    │  │   completed_assignments INT DEFAULT 0              │   │
    │  │   completed_quizzes INT DEFAULT 0                  │   │
    │  │   created_at TIMESTAMP                             │   │
    │  │   updated_at TIMESTAMP                             │   │
    │  │ )                                                   │   │
    │  └─────────────────────────────────────────────────────┘   │
    │                                                             │
    │  ┌─────────────────────────────────────────────────────┐   │
    │  │  Row Level Security Policies                       │   │
    │  ├─────────────────────────────────────────────────────┤   │
    │  │ - Users can view all profiles (public data)        │   │
    │  │ - Users can only UPDATE their own profile          │   │
    │  │ - Enforced at database level                       │   │
    │  └─────────────────────────────────────────────────────┘   │
    └──────────────────────────────────────────────────────────────┘
```

---

## Sign Up Data Flow

```
USER ENTERS FORM
│
├─ Email: test@example.com
├─ Username: testuser
├─ Password: password123
└─ Confirm: password123
     │
     ↓
FRONTEND VALIDATION ✓
├─ Email format check ✓
├─ Username min 3 chars ✓
├─ Password min 6 chars ✓
└─ Passwords match ✓
     │
     ↓
Auth.tsx handleSubmit()
     │
     ↓
AppContext.signup()
     │
     ↓
authService.signup()
     │
     ↓
supabase.auth.signUp({
  email: 'test@example.com',
  password: 'password123',
  options: {
    data: { username: 'testuser' }
  }
})
     │
     ↓
SUPABASE AUTH SERVER
     │
     ├─ Hash password (bcrypt) 🔒
     ├─ Create auth.users entry
     │  - id: 550e8400-e29b-41d4-a716-446655440000
     │  - email: test@example.com
     │  - encrypted_password: $2b$10$...hashed...
     │  - raw_user_meta_data: {"username": "testuser"}
     │  - created_at: 2024-01-21 11:30:00
     │
     └─ INSERT INTO auth.users → TRIGGER FIRES 🚀
        │
        └─ handle_new_user() FUNCTION RUNS
           │
           ├─ READ: auth_id = 550e8400-e29b-41d4-a716-446655440000
           ├─ READ: email = test@example.com
           ├─ READ: username = testuser (from metadata)
           │
           └─ INSERT INTO public.users
              {
                auth_id: 550e8400-e29b-41d4-a716-446655440000,
                email: test@example.com,
                username: testuser,
                level: 1,
                points: 0,
                study_hours: 0,
                completed_assignments: 0,
                completed_quizzes: 0,
                created_at: 2024-01-21 11:30:00
              }
              ✓ Profile created!

     ↓
FRONTEND
├─ Show "Signup successful!"
├─ Send verification email
├─ Redirect to login page
└─ User checks email for verification link
     │
     ↓
USER CLICKS EMAIL VERIFICATION LINK
     │
     ↓
SUPABASE MARKS EMAIL AS VERIFIED
├─ Sets confirmed_at timestamp
└─ User can now login ✓
```

---

## Login Data Flow

```
USER ENTERS FORM
│
├─ Email: test@example.com
└─ Password: password123
     │
     ↓
FRONTEND VALIDATION ✓
├─ Email required ✓
└─ Password required ✓
     │
     ↓
Auth.tsx handleSubmit()
     │
     ↓
AppContext.login()
     │
     ↓
authService.login()
     │
     ↓
supabase.auth.signInWithPassword({
  email: 'test@example.com',
  password: 'password123'
})
     │
     ↓
SUPABASE AUTH SERVER
     │
     ├─ Find auth.users row by email
     │  Found: {
     │    id: 550e8400-e29b-41d4-a716-446655440000,
     │    email: test@example.com,
     │    encrypted_password: $2b$10$...hashed...,
     │    confirmed_at: 2024-01-21 11:35:00 ✓
     │  }
     │
     ├─ Compare provided password with hashed password
     │  bcrypt.compare('password123', '$2b$10$...') ✓ MATCH!
     │
     └─ Generate JWT session token
        {
          user: {
            id: 550e8400-e29b-41d4-a716-446655440000,
            email: test@example.com,
            ...
          },
          session: { access_token: 'eyJhbGc...', ... }
        }

     ↓
FRONTEND RECEIVES SESSION
     │
     ↓
Fetch user profile from public.users
│
├─ Query: SELECT * FROM public.users
├─ WHERE: auth_id = 550e8400-e29b-41d4-a716-446655440000
│
└─ Found profile:
   {
     id: 123e4567-e89b-12d3-a456-426614174000,
     auth_id: 550e8400-e29b-41d4-a716-446655440000,
     email: test@example.com,
     username: testuser,
     level: 1,
     points: 0,
     avatar_url: null,
     bio: null,
     study_hours: 0,
     completed_assignments: 0,
     completed_quizzes: 0,
     created_at: 2024-01-21 11:30:00,
     updated_at: 2024-01-21 11:30:00
   }

     ↓
APPCONTEXT
     │
     ├─ setCurrentUser(profile)
     ├─ loadAllData()
     │  ├─ Load meetings
     │  ├─ Load assignments
     │  └─ Load other data
     │
     └─ setLoading(false)

     ↓
FRONTEND
     │
     ├─ Render Dashboard component
     ├─ Show profile: "testuser" (Level 1)
     ├─ Show points: 0
     ├─ Show avatar
     └─ User logged in! ✓
```

---

## Database Relationship

```
┌─────────────────────────────────────┐
│        auth.users                   │
│  (Managed by Supabase Auth)         │
├─────────────────────────────────────┤
│ id (PK): UUID                       │
│ email: VARCHAR UNIQUE               │
│ encrypted_password: TEXT (hashed)   │
│ raw_user_meta_data: JSON            │
│ confirmed_at: TIMESTAMP             │
│ created_at: TIMESTAMP               │
└─────────────────────────────────────┘
         │
         │ ONE-TO-ONE
         │ Relationship
         │ auth_id = id
         │
         ↓
┌─────────────────────────────────────┐
│        public.users                 │
│  (Your Application Data)            │
├─────────────────────────────────────┤
│ id (PK): UUID                       │
│ auth_id (FK): UUID ← LINKS HERE     │
│ username: VARCHAR UNIQUE            │
│ email: VARCHAR                      │
│ level: INT                          │
│ points: INT                         │
│ avatar_url: VARCHAR                 │
│ bio: TEXT                           │
│ study_hours: INT                    │
│ completed_assignments: INT          │
│ completed_quizzes: INT              │
│ created_at: TIMESTAMP               │
│ updated_at: TIMESTAMP               │
└─────────────────────────────────────┘
```

---

## Row Level Security (RLS) Flow

```
USER 1 (id: 550e8400...) TRIES TO ACCESS DATA
     │
     ↓
SELECT * FROM users
     │
     ↓
RLS POLICY CHECK
     │
     ├─ Policy: "Users can view all profiles"
     │  SELECT ON users USING (true)
     │  ✓ User can VIEW all profiles
     │
     ├─ Policy: "Users can update own profile"
     │  UPDATE ON users USING (auth.uid() = auth_id)
     │  
     │  ├─ IF user tries to UPDATE their own profile
     │  │  auth.uid() = 550e8400... ✓ ALLOWED
     │  │
     │  └─ IF user tries to UPDATE other profile
     │     auth.uid() = 550e8400... but auth_id = 123e4567...
     │     ✗ DENIED (RLS Policy blocks it)
     │
     └─ Database enforces at query level
        No application logic needed!
```

---

## Trigger Execution Flow

```
INSERT INTO auth.users (
  id, email, encrypted_password, raw_user_meta_data, ...
) VALUES (...)
     │
     ↓
INSERT succeeds ✓
     │
     ↓
DATABASE CHECKS TRIGGERS
     │
     ├─ Trigger name: on_auth_user_created
     ├─ Event: AFTER INSERT
     ├─ Timing: Per row
     │
     └─ Fire trigger → Call handle_new_user() function
        │
        ├─ NEW.id ← 550e8400-e29b-41d4-a716-446655440000
        ├─ NEW.email ← test@example.com
        ├─ NEW.raw_user_meta_data ← {"username": "testuser"}
        │
        ↓
        INSERT INTO public.users (
          auth_id,                                    ← NEW.id
          email,                                      ← NEW.email
          username,                    ← NEW.raw_user_meta_data->>'username'
          level,                                      ← 1 (default)
          points,                                     ← 0 (default)
          study_hours,                                ← 0 (default)
          completed_assignments,                      ← 0 (default)
          completed_quizzes,                          ← 0 (default)
          created_at                                  ← NOW()
        ) VALUES (...)
        │
        ↓
        Profile created! ✓

     ↓
ALL DONE
├─ auth.users has user ✓
└─ public.users has profile ✓
   (Linked via auth_id)
```

---

## Error Handling Flow

```
LOGIN ATTEMPT WITH WRONG PASSWORD
     │
     ↓
supabase.auth.signInWithPassword({
  email: 'test@example.com',
  password: 'wrongpassword'
})
     │
     ↓
SUPABASE AUTH
     │
     ├─ Find auth.users by email ✓
     ├─ Compare password with hashed ✗
     │  bcrypt.compare('wrongpassword', '$2b$10$...') → false
     │
     └─ Return error:
        { error: { message: "Invalid login credentials" } }

     ↓
FRONTEND ERROR HANDLING
     │
     ├─ Catch error in try/catch
     ├─ Check error.message
     ├─ Display user-friendly message:
     │  "Invalid email or password. Please try again."
     │
     └─ Keep user on login form
        (They can retry)


SIGNUP WITH DUPLICATE EMAIL
     │
     ↓
supabase.auth.signUp({
  email: 'test@example.com',  ← Already exists!
  password: 'password123',
  options: { data: { username: 'newuser' } }
})
     │
     ↓
SUPABASE AUTH
     │
     ├─ Check if email already in auth.users
     ├─ Found: test@example.com ✗
     │
     └─ Return error:
        { error: { message: "User already registered" } }

     ↓
FRONTEND ERROR HANDLING
     │
     ├─ Catch error in try/catch
     ├─ Check error.message
     ├─ Display user-friendly message:
     │  "This email is already registered. Please try logging in."
     │
     └─ Switch to login mode
        (User can login with that email)
```

---

## Session Flow

```
USER LOGS IN
     │
     ↓
supabase.auth.signInWithPassword()
     │
     ↓
SUPABASE CREATES SESSION
     │
     ├─ Returns: { user, session }
     │  ├─ user: { id, email, ... }
     │  └─ session: { access_token, refresh_token, ... }
     │
     └─ Session stored in browser

     ↓
USER MAKES API REQUESTS
     │
     ├─ Every request includes access_token
     ├─ Backend verifies token signature
     ├─ If valid: ✓ Request allowed
     └─ If expired: ✗ Request denied → refresh_token used

     ↓
USER CLOSES APP / WAIT 1 HOUR
     │
     ├─ access_token expires (1 hour)
     ├─ refresh_token still valid (7 days)
     │
     └─ Next request:
        ├─ Try access_token → expired ✗
        ├─ Use refresh_token → get new access_token ✓
        └─ Request succeeds with new token

     ↓
USER LOGS OUT
     │
     ├─ supabase.auth.signOut()
     ├─ Clears session from browser
     ├─ Invalidates tokens on server
     │
     └─ User returned to login page
```

---

## File Organization

```
src/
├── lib/
│  ├── supabase.ts ← Initialize Supabase client
│  │   export const supabase = createClient(...)
│  │
│  └── api.ts ← API service functions
│      export const authService = {
│        signup(),
│        login(),
│        logout(),
│        getCurrentUser()
│      }
│      
│      export const usersService = {
│        getUserProfile(),
│        updateUserProfile(),
│        getAllUsers()
│      }
│
├── components/
│  └── Auth.tsx ← Login/Signup UI
│      export const Auth = () => {
│        const { login, signup } = useApp()
│        return <SignupForm /> or <LoginForm />
│      }
│
└── context/
   └── AppContext.tsx ← Global state
       export const AppProvider = () => {
         const login = async () => { ... }
         const signup = async () => { ... }
         return <AppContext.Provider>
       }
```

---

This is your complete authentication system! 🚀
