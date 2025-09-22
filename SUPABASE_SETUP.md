# Supabase Setup Guide for FreshTrack

## Quick Setup (Using Existing Credentials)

The app comes pre-configured with test Supabase credentials that are ready to use for demos and testing. No additional setup required!

## Setting Up Your Own Supabase Project

If you want to use your own Supabase project instead of the shared demo one:

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up/login and create a new project
3. Wait for the project to be ready (takes ~2 minutes)

### 2. Get Your Credentials
1. Go to Settings → API in your Supabase dashboard
2. Copy your:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **Anon/Public Key** (starts with `eyJhbGciOiJIUzI1NiIsInR5cCI6...`)

### 3. Update Configuration
Edit `src/config/env.ts` and replace:
```typescript
export const ENV = {
  SUPABASE_URL: 'YOUR_PROJECT_URL_HERE',
  SUPABASE_ANON_KEY: 'YOUR_ANON_KEY_HERE',
  // ... rest stays the same
};
```

### 4. Setup Database
1. In your Supabase dashboard, go to SQL Editor
2. Run the commands from `database-setup.sql` file
3. This creates the required tables and storage buckets

### 5. Test Connection
Run your app and check the console logs to verify the connection works.

## Database Schema

### Tables Created:
- **crates**: Stores all crate information
- **farmers**: Farmer profiles (optional for future use)

### Storage:
- **crate-images**: Bucket for storing crate photos

## Security Notes

- The demo credentials have public access for easy testing
- For production, implement proper Row Level Security (RLS)
- Consider using environment variables for credentials
- Enable proper authentication and authorization

## Troubleshooting

### Connection Issues:
1. Verify your URL and key are correct
2. Check your internet connection
3. Ensure database tables exist
4. Check Supabase project status

### Image Upload Issues:
1. Verify storage bucket exists
2. Check storage policies allow public uploads
3. Ensure image paths are correct

### Data Sync Issues:
1. Check offline storage is working
2. Verify sync service is running
3. Look for error messages in console logs