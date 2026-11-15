# Dristi Foundation

A full-stack web application that lets a community foundation share its work and manage citizen registrations online.

The public site presents programs and announcements. Authenticated citizens can apply for services and track their applications. Administrators manage programs and review submissions.

**Live application:** [dristi-foundation.vercel.app](https://dristi-foundation.vercel.app/)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Security Model](#security-model)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Supabase Setup](#supabase-setup)
- [Administrator Access](#administrator-access)
- [Available Scripts](#available-scripts)
- [Deployment](#deployment)
- [Production Checklist](#production-checklist)
- [Troubleshooting](#troubleshooting)

---

## Features

### Public site
- Responsive home, About, Work, Updates, and Atelier North pages.

### Citizen portal
- Account registration and sign-in with email confirmation.
- Event listings.
- Eye camp and book program applications.
- Custom update applications.
- Application status tracking.

### Administration
- Protected dashboard for managing events and posts.
- Review of citizen registrations.
- MFA-gated administrator operations.

### Media and data
- Supabase Postgres for application data.
- Supabase Storage for published images.

---

## Tech Stack

| Area | Technologies |
| --- | --- |
| UI | React 19, JavaScript, Tailwind CSS 4 |
| Routing | React Router 7 |
| Build tooling | Vite 8 |
| Backend | Supabase Auth, Postgres, Row Level Security, Storage |
| Hosting | Vercel |

---

## Architecture

```text
src/
├── components/   Shared navigation, footer, cards, and loading UI
├── config/       Organization details and application form templates
├── context/      Authentication, profile, role, and MFA state
├── pages/
│   ├── public/   Public foundation pages
│   ├── user/     Citizen portal and application flows
│   └── admin/    Event, post, and registration management
├── routes/       Protected citizen and administrator routes
└── services/     Supabase client and data-access modules

supabase/
└── schema.sql    Database schema, policies, functions, and Storage setup
```

The browser talks to Supabase directly using the publishable (anon) key. All data access is enforced by Row Level Security (RLS) policies in Postgres.

---

## Security Model

| Layer | Responsibility |
| --- | --- |
| **Row Level Security** | The authorization boundary. Every read and write is checked in the database. |
| **Route guards (client)** | Navigation UX only. They are **not** a security control. |
| **Supabase Auth** | Email/password authentication with email confirmation and a 12-character password minimum. |
| **Administrator MFA** | Admin operations require the `admin` role, the `admin_mfa_enabled` flag, and an MFA-authenticated (`aal2`) session. |
| **Security headers** | `vercel.json` sets the SPA fallback and response headers, including a Content Security Policy. |

### Roles

| Role | How it is assigned | Access |
| --- | --- | --- |
| `user` | Default for every new account | Citizen portal and own applications |
| `admin` | Granted manually by the project owner after identity verification | Admin dashboard, subject to MFA checks |

> **Important:** Never place a Supabase service-role key in frontend code or in any `VITE_` variable. Anything prefixed with `VITE_` is bundled into the browser.

---

## Getting Started

### Prerequisites

- Node.js (LTS) and npm
- A [Supabase](https://supabase.com/) project

### Installation

1. **Install dependencies**

   ```sh
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your Supabase project values (see [Environment Variables](#environment-variables)).

3. **Set up the database**

   Run `supabase/schema.sql` in the Supabase SQL Editor (see [Supabase Setup](#supabase-setup)).

4. **Start the development server**

   ```sh
   npm run dev
   ```

   Vite prints the local URL in the terminal. Supabase-backed features require a configured project and schema.

---

## Environment Variables

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL, e.g. `https://your-project.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase publishable (anon) key |

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

---

## Supabase Setup

`supabase/schema.sql` is the complete, rerunnable setup script. It creates and configures:

- Application tables
- The user profile trigger
- Row Level Security policies
- Administrator MFA checks
- The public `post-images` Storage bucket

It also repairs existing projects, so no separate migration files are required.

### Authentication settings

In **Supabase → Authentication**:

- Keep **email confirmation enabled**.
- Set the production **Site URL** and allowed **redirect URLs**.
- Use a **12-character password minimum**, matching the application.

The application uses email/password authentication. Phone numbers are optional contact details only.

---

## Administrator Access

New accounts always receive the `user` role. Administrator access requires **all** of the following:

1. The `admin` role on the user's profile.
2. The owner-controlled `admin_mfa_enabled` flag.
3. An MFA-authenticated (`aal2`) session.

A trusted project owner should verify the person's identity and authenticator out of band **before** granting access. Do not enable the flag before verification.

To grant access, run the following in the Supabase SQL Editor, using the administrator's email:

```sql
update public.profiles
set role = 'admin',
    admin_mfa_enabled = true
where id = (
  select id
  from auth.users
  where email = 'admin@example.com'
);
```

The admin sign-in route is `/admin/login`. It is not linked in public navigation, but keeping the URL private is **not** an access control.

---

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run lint checks |
| `npm run build` | Create a production build |
| `npm audit` | Check dependencies for known vulnerabilities (run periodically) |

---

## Deployment

The application is deployed on [Vercel](https://vercel.com/).

1. Import the repository into Vercel.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as project environment variables.
3. In Supabase, configure the production domain and email-confirmation redirects.
4. Deploy.

`vercel.json` provides the SPA fallback and security response headers, including the Content Security Policy. Update the policy only when intentionally adding another trusted resource host.

---

## Production Checklist

- [ ] Replace the placeholder organization address and registration number in `src/config/orgInfo.js` with verified details.
- [ ] Confirm production Supabase email, redirect, and administrator MFA settings.
- [ ] Review Row Level Security and Storage policies whenever the schema or data access patterns change.
- [ ] Run `npm run lint` and `npm run build` with no errors.
- [ ] Run `npm audit` and address relevant findings.

---
