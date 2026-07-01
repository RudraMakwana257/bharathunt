# Auth Feature

## Overview
Supabase Auth with email/password and Google OAuth.
One account type: users can be both creators and visitors.

## User Model
- User identity managed by Supabase Auth (auth.users)
- Profile stored in public.profiles table (created on signup via trigger)
- Profile fields: id, username, display_name, bio, avatar_url, website_url, twitter_handle

## Auth Flow
1. User signs up via email+password or Google OAuth
2. Supabase Auth creates auth.users record
3. Database trigger creates public.profiles row
4. Server Component checks auth via createServerClient() reading cookies
5. middleware.ts protects /dashboard, /submit, /edit/* routes
6. API routes verify auth via createServerClient().auth.getUser()

## Pages
| Route | Component | Auth Required |
|-------|-----------|---------------|
| /login | LoginForm | No |
| /signup | SignupForm | No |
| /profile/[username] | ProfilePage | No (read-only public) |
| /dashboard | DashboardLayout | Yes |

## Routes
- POST /api/auth/signup
- POST /api/auth/login
- POST /api/auth/google
- POST /api/auth/logout

## RLS Policies
- profiles: Anyone can read. User can only update their own.
- Row Level Security: Always use authenticated user's client, never service role.

## Implementation Details
- Server client: lib/supabase/server.ts (uses @supabase/ssr for cookie handling)
- Client client: lib/supabase/client.ts (uses @supabase/supabase-js for browser)
- middleware.ts: Checks session cookie, redirects to /login if unauthenticated on protected routes
- Profile avatar: Cloudinary URL stored in profiles.avatar_url
- Username: Unique, set during signup, used in /profile/[username] URL
