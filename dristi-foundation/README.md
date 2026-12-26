<div align="center">

# Drishti Foundation

**Empowering Communities, Enlightening Lives**

A full-stack community foundation web platform for Kumarghat, Tripura — combining public awareness, citizen service applications, emergency ambulance dispatch, and MFA-protected administration.

[![Live Website](https://img.shields.io/badge/Live%20Website-dristi--foundation.vercel.app-4F46E5?style=for-the-badge&logo=vercel&logoColor=white)](https://dristi-foundation.vercel.app/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

### 🌐 [Visit Live Application → https://dristi-foundation.vercel.app/](https://dristi-foundation.vercel.app/)

</div>

---

## Overview

**Drishti Foundation** serves communities across Tripura through healthcare, education, and emergency relief programs. This web application digitizes the foundation's entire workflow:

- **Visitors** can explore foundation initiatives, read public updates, browse field work stories, and request the **emergency ambulance without logging in**.
- **Citizens** can create an account, register for **eye checkup camps**, apply for **free books & study materials**, submit **update-linked applications**, and track live approval status.
- **Administrators** manage public updates, field work stories, events, citizen registrations, and live **ambulance availability & dispatch** inside a TOTP MFA-protected dashboard.

---

## Key Features

### 🌍 Public Experience
- **Home** — Hero showcase, quick citizen & emergency ambulance actions, focus areas, recent updates, and field work highlights.
- **About & Our Work** — Foundation mission and dynamic field-story gallery filterable by initiative (*Eye Camps*, *Book Distribution*, *Flood Relief*, *Community*).
- **Updates** — Official announcements and notices published by admins, with optional direct application CTAs.
- **Emergency Ambulance (`/ambulance`)** — Direct hotline click-to-call (`+91 94363 39972`), live availability indicator, urgency selection (*Critical*, *Urgent*, *Scheduled*), and **guest booking** (no login required).

### 👤 Citizen Portal
- **Authentication & Account Security** — Email/password signup and sign-in, password reset, and optional TOTP authenticator setup (`/account/security`).
- **Events & Applications** — Dedicated forms for **Eye Checkup Camps**, **Free Book Distribution**, and dynamic **Update Applications**.
- **My Applications (`/my-applications`)** — Live status tracking (*Pending*, *Approved*, *Rejected*) with printable acknowledgment slips and linked ambulance requests.

### 🛡️ Admin Panel *(MFA + AAL2 Protected)*
- **Dashboard (`/admin`)** — Live counts for posts, events, registrations, pending approvals, and pending ambulance requests.
- **Manage Posts (`/admin/posts`)** — Create, edit, and delete both **Public Updates** and **Our Work** stories with Supabase Storage image uploads.
- **Manage Events (`/admin/events`)** — Create and toggle registration for eye camps, book drives, flood relief, and community programs.
- **Registrations (`/admin/registrations`)** — Review, filter, approve, or reject citizen applications.
- **Manage Ambulance (`/admin/ambulance`)** — Toggle single-ambulance availability, update vehicle/driver details, click-to-call patients, and track requests from `pending` → `approved` → `dispatched` → `completed` / `cancelled`.

---

## Role-Based Access & Security

Authorization is enforced **in Postgres with Row Level Security (RLS)** — client-side route guards only handle navigation UX.

| Capability | Visitor (Guest) | Citizen (`user`) | Admin (`admin` + MFA `aal2`) |
| --- | :---: | :---: | :---: |
| Home, About, Our Work, Updates | ✅ | ✅ | ✅ |
| View Ambulance Status & Submit Guest Request | ✅ | ✅ | ✅ |
| Register for Camps / Apply for Books | ❌ | ✅ | ✅ |
| Read Own Applications & Ambulance Requests | ❌ | ✅ | ✅ |
| Create / Edit / Delete Posts & Events | ❌ | ❌ | ✅ |
| View & Manage All Registrations & Dispatch | ❌ | ❌ | ✅ |

**Security highlights:**
- `public.is_admin()` requires `role = 'admin'`, `admin_mfa_enabled = true`, **and** a verified `aal2` TOTP session.
- Guest ambulance bookings allow anonymous `INSERT` only (`status = 'pending'`) with **no anonymous `SELECT`**, protecting patient privacy.
- Admin sign-in lives on a dedicated, unlinked route (`/admin/login`) with generic error handling on citizen sign-in.
- Storage uploads to `post-images` are restricted to admins and validated image MIME types (`jpeg`, `png`, `webp`, max 5 MB).

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, JavaScript (ESM), Tailwind CSS 4 |
| **Routing** | React Router 7 |
| **Build Tool** | Vite 8 |
| **Backend & Database** | Supabase (PostgreSQL, Row Level Security, Triggers) |
| **Authentication** | Supabase Auth (Email/Password, Password Reset, TOTP MFA) |
| **File Storage** | Supabase Storage (`post-images` bucket) |
| **Deployment** | Vercel (with SPA rewrites & security headers via `vercel.json`) |

---

## Project Structure

```text
dristi-foundation/
├── public/
│   └── logo.jpg
├── src/
│   ├── components/            # Navbar, Footer, PostCard, EventCard, Loader
│   ├── config/                # orgInfo.js, applicationForms.js
│   ├── context/               # AuthContext.jsx (session, profile, role, MFA level)
│   ├── pages/
│   │   ├── public/            # Home, About, OurWork, Updates, Ambulance
│   │   ├── auth/              # Login (citizen & adminOnly), Signup
│   │   ├── user/              # Events, EyeCampForm, BookApplyForm, UpdateApplicationForm, MyApplications, AccountSecurity
│   │   └── admin/             # Dashboard, ManagePosts, ManageEvents, ManageAmbulance, Registrations
│   ├── routes/                # ProtectedRoute.jsx, AdminRoute.jsx
│   ├── services/              # supabaseClient, postService, eventService, registrationService, ambulanceService
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── supabase/
│   ├── schema.sql             # Complete rerunnable DB schema, RLS, triggers & storage
│   └── migrations/
│       └── 20261226_add_ambulance.sql
├── .env.example
├── vercel.json
├── vite.config.js
└── package.json
```

---

## Database Schema

| Table | Purpose |
| --- | --- |
| `profiles` | User profile metadata, `role` (`user` / `admin`), and `admin_mfa_enabled` |
| `posts` | Public updates (`type = 'update'`) and field work stories (`type = 'our_work'`), with optional dynamic application fields |
| `events` | Camps and programs (`eye_camp`, `book_distribution`, `flood_relief`, `other`) |
| `registrations` | Citizen applications linked to an event or update post (`pending` / `approved` / `rejected`) |
| `ambulance_status` | Single-row live status for the foundation ambulance (availability, vehicle, driver, hotline) |
| `ambulance_requests` | Guest & citizen ambulance dispatch requests (`pending` → `approved` → `dispatched` → `completed` / `cancelled`) |

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js** LTS and **npm**
- A **Supabase** project

### 1. Install dependencies
```bash
cd dristi-foundation
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and add your public Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
```

> Never commit `.env` or expose a Supabase `service_role` key in frontend code.

### 3. Set up the database
Run [`supabase/schema.sql`](supabase/schema.sql) in the **Supabase SQL Editor**. It is rerunnable and sets up all tables, RLS policies, helper functions, triggers, ambulance tables, and the `post-images` Storage bucket.

### 4. Start the development server
```bash
npm run dev
```

---

## Administrator Setup

1. Create a user account via `/signup` (or Supabase → Authentication → Users).
2. Grant the `admin` role in **Supabase SQL Editor**:
   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'admin@example.com');
   ```
3. Sign in at **`/admin/login`**, go to **`/account/security`**, and enroll your authenticator app (Google / Microsoft Authenticator).
4. After verifying the authenticator setup, enable admin MFA access:
   ```sql
   update public.profiles
   set admin_mfa_enabled = true
   where id = (select id from auth.users where email = 'admin@example.com');
   ```
5. Sign in at **`/admin/login`** using your email, password, and 6-digit authenticator code to access `/admin`.

---

## Scripts

```bash
npm run dev      # Start local Vite dev server
npm run build    # Create production build in dist/
npm run preview  # Preview production build locally
npm run lint     # Run oxlint checks
```

---

## Deployment (Vercel)

1. Import the repository into **Vercel** and set the Root Directory to `dristi-foundation` (if deploying from the monorepo root).
2. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. In **Supabase → Authentication → URL Configuration**, add your production domain (`https://dristi-foundation.vercel.app`) to **Site URL** and **Redirect URLs**.
4. `vercel.json` handles SPA routing and security headers automatically.

---

## Contact

**Drishti Foundation**
- **Location:** Kumarghat, Tripura
- **Email:** [drishtifoundation2018@gmail.com](mailto:drishtifoundation2018@gmail.com)
- **Phone / Ambulance Hotline:** [+91 94363 39972](tel:+919436339972)
- **Live Site:** [https://dristi-foundation.vercel.app/](https://dristi-foundation.vercel.app/)

---

<div align="center">
  Built with care for community service in Tripura.
</div>
