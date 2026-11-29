# Parihara Web — Officer & Admin Portal

**Parihara Web** is the Next.js web portal for **Municipal Officers (`OFFICER`)** and **Administrators (`ADMIN`)** to triage, assign, track, and resolve citizen complaints submitted through the Parihara Flutter mobile app.

> **Role Separation:** Citizen (`USER`) accounts use the Parihara Flutter mobile app and are blocked from signing into this web portal.

---

## Tech Stack

- **Next.js 16** (App Router + Turbopack)
- **React 19** & **TypeScript 5**
- **Tailwind CSS v4**
- **Axios** (with automatic `401` refresh-token rotation interceptor)
- **Lucide React** (icons)

---

## Features & Routes

| Route | Access | Description |
| :--- | :--- | :--- |
| `/login` | Public | Officer & Admin sign-in (blocks citizen `USER` logins) |
| `/dashboard` | Officer, Admin | KPI cards (Total, In Progress, Resolved, Overdue SLA, Avg Citizen Rating, Users/Officers) + Status & Category breakdowns |
| `/queue` | Officer, Admin | Assigned complaints queue sorted by earliest SLA deadline, with status/severity filters & overdue badges |
| `/complaints` | Officer, Admin | Searchable, filterable, paginated table of all complaints |
| `/complaints/[id]` | Officer, Admin | Complaint details, citizen & resolution proof photos, Google Maps GPS link, Assign Officer modal (`ADMIN`), status updater, Resolve with Proof modal, Status Timeline, and Comments thread |
| `/admin/officers` | Admin only | Paginated users list, Create Officer modal (with Department & Ward), role switcher, Active/Disabled toggle |
| `/admin/categories` | Admin only | Manage complaint categories, Flutter icon keys, SLA hours & linked departments |
| `/admin/departments` | Admin only | Full CRUD for municipal departments |
| `/admin/wards` | Admin only | Full CRUD for municipal wards & councillor contacts |
| `/profile` | Officer, Admin | Edit profile, upload avatar photo, change password, and Sign Out All Devices |

---

## Prerequisites

- **Node.js 20+** and **npm**
- Running **Parihara Backend** (Spring Boot API — see `../parihara/README.md`)

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create `.env.local` in `parihara-web/`:
   ```dotenv
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
   ```
   *(Update the port to `8081` if running the backend with the `dev` profile.)*

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) and sign in with an `ADMIN` or `OFFICER` account.

---

## Available Scripts

```bash
npm run dev    # Start local development server (port 3000)
npm run build  # Run TypeScript check and build production bundle
npm run start  # Start production server
npm run lint   # Run ESLint
```

---

## Authentication Flow

- Access tokens (`token`) and refresh tokens (`refreshToken`) are managed in [src/lib/api.ts](src/lib/api.ts) and [src/context/AuthContext.tsx](src/context/AuthContext.tsx).
- When an access token expires (`401 Unauthorized`), the Axios response interceptor automatically pauses queued requests, calls `POST /api/v1/auth/users/refresh`, stores the rotated tokens, and retries the original requests transparently.
- If refresh fails (expired or revoked), the session is cleared and the user is redirected to `/login`.
