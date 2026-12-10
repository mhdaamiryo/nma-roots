# NMA Roots — Family Archive

A React + Vite family tree with a private Supabase email/password sign-in, interactive tree, member profiles and an administrator editing view.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
``

## Configure authentication

1. Create a project at [Supabase](https://supabase.com/).
2. In **Project Settings → API**, copy the Project URL and anon/publishable key into `.env`.
3. In **Authentication → Providers**, enable Email.
4. Create family accounts from **Authentication → Users** (invite users or create them manually). Public sign-up is not exposed in this app.
5. Set `VITE_ADMIN_EMAIL` to the email address that should see administrator controls.
6. Restart the Vite server after changing `.env`.

Only the anon/publishable key belongs in a browser app. Never put a Supabase service-role key in `.env` used by Vite or commit real credentials.

## Add portraits

Put image files in `public/members/` and set a member's photo path in the profile editor, for example:

`/members/abdullah.jpg`

For a source-controlled change, edit the matching entry in the starter member list in `src/App.jsx` and commit the image under `public/members/`.

## Family data

The starter tree contains sample placeholder people because the supplied reference image does not provide readable names or biographical details. Replace the entries in `starterMembers` in `src/App.jsx` with the real family records. Each record has:

- `id`: unique identifier
- `name`, `relation`, `generation`
- `parentId`: the parent member's ID (use `null` for a root)
- `birth`, `death`, `location`, `bio`
- `photo`: public image path, e.g. `/members/person.jpg`

The admin editor currently saves profile changes in that browser's local storage. It is intended for quick curation on the admin device; it does not sync edits to other devices. For multi-admin or cross-device editing, connect a Supabase database table with Row Level Security policies before launch.

## Build

```bash
npm run build
npm run preview
``
