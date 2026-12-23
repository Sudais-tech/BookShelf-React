# Bookshelf + Supabase setup

This project keeps the existing React UI and connects authentication, books, profile settings and shelf visibility to Supabase.

## 1. Create a Supabase project
Create a project at https://supabase.com and open Project Settings > API. Copy the Project URL and the publishable (anon) key. Never put a service-role/secret key in a browser app.

## 2. Create database tables and security policies
Open SQL Editor in the Supabase dashboard, paste all of `supabase/schema.sql`, and run it. This creates `profiles`, `books`, and `shelf_settings` with Row Level Security policies.

## 3. Configure React
Copy `.env.example` to `.env` in the project root and fill in:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` (your publishable/anon key)

Restart the Vite server after editing `.env`.

## 4. Install and run
```bash
npm install
npm run dev
```

## 5. Authentication settings
In Supabase > Authentication > URL Configuration, set the Site URL to your local development URL (for example `http://localhost:5173`) while developing. Email confirmation can be enabled; if enabled, users must confirm their email before signing in.

## What is connected
- Sign up and sign in use Supabase Auth.
- Books are stored in PostgreSQL and filtered by the signed-in user's access policies.
- Profile changes are saved in `profiles`.
- Public/private shelf setting is saved in `shelf_settings`.
- Book cover URL is stored in `books.cover_url`.

Note: The current frontend has a cover-image URL field, not a PDF upload/reader purchase workflow. PDF storage, payments, and public visitor routing would be separate features if you want a PDF bookstore.
