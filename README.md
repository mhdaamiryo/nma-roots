# NMA Roots

A private, mobile-friendly family genealogy and digital archive. NMA Roots brings family connections, member profiles and family stories together in one interactive family tree.

**Live application:** https://nma-roots.vercel.app/

## Features

- Explore an interactive, multi-generation family tree.
- Open member profiles with names, relationships, generation, dates, location and biography.
- Search and navigate family members.
- Sign up and sign in using Supabase Authentication.
- Gate family access behind administrator approval.
- Allow administrators to add, edit and remove family members.
- Upload and display family profile photographs.
- Store shared family records in Supabase and receive updates through Supabase Realtime.
- Responsive interface for desktop and mobile screens.

## Technology stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, JavaScript |
| Build tool | Vite |
| Styling | Tailwind CSS 4, custom CSS |
| Interactive family tree | React Flow (`@xyflow/react`) |
| Backend services | Supabase |
| Database | PostgreSQL (via Supabase) |
| Authentication | Supabase Auth |
| Image storage | Supabase Storage |
| Live data updates | Supabase Realtime |
| Animation | Framer Motion |
| Icons | Lucide React |
| Version control | Git and GitHub |
| Deployment | Vercel |

## Run locally

### Requirements

- Node.js (a current LTS release is recommended)
- npm
- A Supabase project

### 1. Clone and install

```bash
git clone https://github.com/mhdaamiryo/nma-roots.git
cd nma-roots
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and enter your Supabase project values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
VITE_ADMIN_EMAIL=admin@example.com
```

Use your project's public/anon (publishable) key. **Never put a Supabase service-role key or other secret in a `VITE_*` variable or frontend code.**

### 3. Configure Supabase

1. In the Supabase Dashboard, enable Email authentication.
2. Open **SQL Editor** and run the complete `supabase/schema.sql` script. This creates the shared `family_members` table, enables Row Level Security and adds the Realtime publication.
3. In **Storage**, create a bucket named `family-photos`. The current app uses public image URLs to display profile photos; configure bucket visibility and storage policies deliberately for your privacy requirements.
4. Create an account through the app.
5. An administrator must approve accounts by setting the user's server-managed `app_metadata` claim to `{ "approved": true }`. For the administrator, set `{ "role": "admin", "approved": true }`. After changing claims, the user should sign out and sign in again so the refreshed session token contains the new claims.

The SQL policies use server-managed `app_metadata` claims for database access. Do not use user-editable `user_metadata` for authorization.

### 4. Start the development server

```bash
npm run dev
```

Vite prints the local development URL in the terminal.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |

## Deployment

The project is configured for a Vite deployment and can be deployed through Vercel:

1. Import the GitHub repository into Vercel.
2. Add the same environment variables from your local `.env` file in the Vercel project settings.
3. Use `npm run build` as the build command and `dist` as the output directory (Vercel normally detects Vite automatically).
4. Deploy the project.

Keep environment variables configured separately for Production, Preview and Development as needed.

## Project structure

```
nma-roots/
├── public/             # Static assets
├── src/
│   ├── App.jsx         # Main application, family tree and UI
│   ├── familyData.js   # Initial family-tree data
│   ├── App.css         # Application styles
│   └── main.jsx        # React entry point
├── supabase/
│   └── schema.sql      # Database table, RLS policies and Realtime setup
├── .env.example        # Required environment variable names
├── index.html
├── package.json
└── vite.config.js
```

## Security and privacy notes

NMA Roots is intended for a private family context and may contain personal family information. Before using it with real or sensitive data:

- Review Supabase Row Level Security policies and Storage policies.
- Keep the database and photo bucket access no more public than necessary.
- Never commit your real `.env` file, service-role key, passwords or private credentials.
- The `VITE_ADMIN_EMAIL` value is frontend configuration, not a secure authorization boundary. Use the server-managed Supabase `app_metadata` claims and database policies for access control.
- For a production deployment, move sensitive administrative operations and approval management behind trusted server-side code (such as a Supabase Edge Function), and audit all policies before inviting users.

## Contributing

For a change or bug report, open a GitHub issue or submit a pull request.

---

Built to preserve family connections and stories for generations.
