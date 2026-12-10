# NMA Roots — Family Archive

A mobile-first React + Vite family tree with Supabase authentication, approval-gated accounts, member profiles and administrator tools.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

## Authentication and approval

1. In Supabase, open **Authentication → Providers → Email** and enable Email.
2. The website offers **Create an account**. A new person signs up with email and password.
3. Their account is held at the **Access Pending** screen until you approve it.
4. To approve: open **Supabase → Authentication → Users**, select the new user, and edit their **app_metadata** to include:
   ```json
   { "approved": true }
   ``
   Save the user, then ask them to sign out and sign in again. The website checks the signed-in JWT's app_metadata claim. Do not put approval in user_metadata because users can edit that themselves.
5. Set your administrator account's **app_metadata** to `{ "role": "admin", "approved": true }`. Admin access is based on this server-managed claim so database security policies can verify it; an email address in frontend environment variables is not secure authorization.
6. For a public launch, move admin identity and approval management to a trusted server/Edge Function. The current admin email is a frontend configuration value and is not a complete authorization system for database writes.

## Photo uploads

1. In Supabase, open **Storage** and create a bucket named `family-photos`.
2. Set the bucket to **Public** so profile images can be displayed by the website.
3. Open **SQL Editor** and run the following SQL, replacing the email with the exact admin email used in `.env`:

```sql
create policy "Admin can upload family photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'family-photos'
  and (auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL'
);

create policy "Admin can update family photos"
on storage.objects for update to authenticated
using (
  bucket_id = 'family-photos'
  and (auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL'
)
with check (
  bucket_id = 'family-photos'
  and (auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL'
);

create policy "Admin can delete family photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'family-photos'
  and (auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL'
);

create policy "Public can view family photos"
on storage.objects for select to public
using (bucket_id = 'family-photos');
```

4. Sign in as admin, open a member's profile, choose **Edit member details**, then **Choose photo from this device**. Save details after the upload finishes.

## Family data and current limitation

Family profiles are stored in the shared `public.family_members` Supabase table. Admin additions, edits and deletions are written to the database; approved family members can read the shared records. The app subscribes to Supabase Realtime so changes appear while the site is open, and it loads the latest data on each visit. The first admin to open the app seeds the table with the existing family tree (including any legacy local edits in that admin browser). Run `supabase/schema.sql` once in Supabase SQL Editor before using the shared tree. For secure writes, set the administrator's Supabase **app_metadata** to `{ "role": "admin", "approved": true }`; for each approved family account set `{ "approved": true }`. These are server-managed app_metadata claims, not user_metadata. After changing app_metadata, the user must sign out and sign in again so the JWT refreshes. Never put a service-role key in frontend code.

## Build

```bash
npm run build
npm run preview
```
