# Magar Hospital Management System — Production Setup & Deployment

A full-stack Hospital Management System powered by **React, Vite, Tailwind CSS, React Router, Lucide Icons**, and **Supabase (PostgreSQL + Auth + Row Level Security)**.

---

## Security Architecture

- **No Plaintext Passwords:** Authentication is handled by Supabase Auth (server-side password hashing). Zero passwords or demo credentials are stored in frontend code.
- **Generic Authentication Errors:** Failed logins always display `"Invalid login credentials. Please try again."` to prevent account enumeration.
- **Login Rate Limiting:** Enforces Supabase Auth server-side rate limits plus a client-side progressive lockout after 5 consecutive failed attempts.
- **Server-Side Validation & RLS:** All tables in `supabase/migrations/001_initial_schema.sql` enforce PostgreSQL `CHECK` constraints, foreign keys, and **Row Level Security (RLS)** policies tied to `public.profiles.role` (`reception` or `doctor`).
- **Environment-Protected Keys:** Public Supabase URL and anon/publishable key are loaded from `.env` (gitignored). Never commit `.env` or expose `service_role` keys in the frontend.

---

## 1. Supabase Database & Auth Setup

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).
3. In **Authentication → Users**, create your staff accounts (e.g., Reception email and Doctor email).
4. Insert their roles into `public.profiles` using their Auth User UUIDs:
   ```sql
   insert into public.profiles (id, full_name, title, role)
   values
     ('<RECEPTION_USER_UUID>', 'Priya Sharma', 'Senior Receptionist', 'reception'),
     ('<DOCTOR_USER_UUID>', 'Dr. Rajesh Magar', 'MD, General Physician (Reg. MH-40921)', 'doctor');
   ```
5. Copy `.env.example` to `.env` and fill in your Supabase project values:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   ```

---

## 2. Local Development & Production Build

```bash
npm install
npm run dev      # Local development
npm run build    # Production build -> dist/
npm run preview  # Preview dist/ locally
```

---

## 3. Deploying to Client's Existing Domain & Hosting

1. **Archive/Stop Old Software:** Back up the client's old software files and database on their hosting control panel (e.g., cPanel File Manager) before removing or moving them out of `public_html/`.
2. **Build Production Bundle:** Run `npm run build` locally (with `.env` configured).
3. **Upload `dist/` Contents:** Upload everything inside `dist/` (including `.htaccess` and `_redirects`) into the domain's web root (e.g., `public_html/`).
4. **Nginx Hosting (if applicable):** Add `try_files $uri $uri/ /index.html;` inside your `location /` block so React Router routes work on refresh.

---

## 4. Secure Voice AI (Groq Whisper via Supabase Edge Function)

To keep your `GROQ_API_KEY` completely hidden from the browser, voice transcription runs through `supabase/functions/transcribe/index.ts` (authenticated doctor-only):

```bash
npx supabase login
npx supabase link --project-ref <YOUR_PROJECT_REF>
npx supabase secrets set GROQ_API_KEY=<YOUR_GROQ_API_KEY>
npx supabase functions deploy transcribe
```


1. **Archive/Stop Old Software:** Back up the client's old software files and database on their hosting control panel (e.g., cPanel File Manager) before removing or moving them out of `public_html/`.
2. **Build Production Bundle:** Run `npm run build` locally (with `.env` configured).
3. **Upload `dist/` Contents:** Upload everything inside `dist/` (including `.htaccess` and `_redirects`) into the domain's web root (e.g., `public_html/`).
4. **Nginx Hosting (if applicable):** Add `try_files $uri $uri/ /index.html;` inside your `location /` block so React Router routes work on refresh.
