# Bookshelf React — frontend starter

A responsive React + Vite frontend based on the supplied Figma screenshot and Bookshelf SoaML guide.

## Included screens

1. Public Homepage / landing entry (sign-in entry screen)
2. Sign In
3. Create Account
4. Reader Dashboard
5. My Shelf
6. Add Book
7. Book Details Edit
8. Public Shelf
9. Sharing Settings
10. Profile Account Settings

The reader workspace uses a left sidebar. Books can be added, edited, deleted, searched, and filtered. Demo data and profile/sharing preferences are stored in browser localStorage.

## Run locally

1. Install Node.js (LTS).
2. Extract this ZIP.
3. Open a terminal in the extracted `bookshelf-react` folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL printed by Vite (usually http://localhost:5173).

## Important backend note

This is a frontend demonstration. Sign-in is simulated and localStorage is used; it is not connected to a real backend. The supplied SoaML document (pages 2–5 and 10–15) describes Bookshelf as a personal reading tracker with Supabase Auth, PostgreSQL, and database Row Level Security (RLS). Connect Supabase and implement RLS before using real accounts or publishing private/public shelf data. Do not put a Supabase service-role key in frontend code.

The supplied SoaML guide explicitly excludes online book purchasing/payment processing from Release 1 (page 5), so this starter does not add selling or payment features.

# Project Features

- User-friendly interface
- Book collection management
- Supabase backend integration
- Responsive design

## Technologies Used

- React.js
- JavaScript
- Vite
- Supabase
- CSS

## Book Details Feature

- Users can view book details.
- Users can explore book information.
- Book collection is organized.
