# BTHS NHS Website

A modern Next.js-based website for the Brooklyn Technical High School National Honor Society, featuring member authentication and points tracking.

## Tech Stack

- **Next.js 16** - React framework for production
- **TypeScript** - Type-safe JavaScript
- **React 19** - UI library
- **Tailwind CSS** - Utility-first CSS framework
- **Supabase** - Backend database and authentication
- **Vercel** - Hosting and deployment platform

## Environment Setup

### .env.local File

Create a `.env.local` file in the root directory with the following variables:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_public_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SESSION_SECRET=long_random_string
```

`SESSION_SECRET` signs the login cookie. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` and set the same kind of value in Vercel. Changing it logs everyone out.

## Member Logins

- Members log in with their **BTHS email** and a password 
- Their points come from the `General Points` table and their committee's table (e.g. `Tutoring`), matched by email, so the login email must match the points sheet.
- The `users` table has the same columns as the login Google Sheet, so its CSV imports directly.

## Points Sync

- Each tab of the points spreadsheet (`General Points`, `Alumni Services`, ... `Tutoring`) is copied hourly into a Supabase table with the same name by a Google Apps Script (kept outside this repo).
- Every cell is stored as text. The site counts anything that isn't a number (e.g. "excused") as 0 and shows it as typed.

## Hosting & Deployment

This project is hosted on Vercel, which provides seamless integration with Next.js:

- Push to GitHub to auto-deploy
- Environment variables are configured in Vercel's dashboard
- Zero-config deployment for Next.js apps

### Getting Started

1. Install dependencies: `npm install`
2. Set up `.env.local` with your Supabase credentials
3. Run dev server: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── (pages)/          # Main page routes
│   │   ├── login/        # Login page
│   │   ├── member-points/ # Member dashboard
│   │   └── ...
│   ├── api/              # API routes
│   │   ├── login/        # Authentication endpoint
│   │   └── member/       # Member data endpoints
│   └── layout.tsx        # Root layout
├── components/           # Reusable React components
├── config/              # Configuration files
└── utils/               # Utility functions
    └── supabase/        # Supabase client setup
```

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm start` - Start production server