# ShebaSlot — Client

**ShebaSlot** is a healthcare appointment platform for Bangladesh: patients find BMDC-verified specialists, book real open slots, pay securely through Stripe Checkout (test mode; SSLCommerz bKash/Nagad/cards integration is kept ready to enable by env) and receive prescriptions and PDF invoices in their dashboard. Doctors publish slots, run a patient queue and track analytics; admins verify doctors and audit the whole platform. An AI Health Assistant guides patients to the right department.

- **Live client (Vercel):** https://caresync-client-eosin.vercel.app
- **Live server (Render):** https://caresync-server-mlr2.onrender.com

## Test credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@shebaslot.com` | `Admin@123` |
| Doctor / Operator | `doctor@shebaslot.com` | `Doctor@123` |
| Patient | `patient@shebaslot.com` | `Patient@123` |

The login page shows click-to-fill demo accounts unless `NEXT_PUBLIC_SHOW_DEMO_LOGINS=false`.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev                  # http://localhost:3000
```

Production: `npm run build && npm start` (port 3000). The client builds and runs with no env set — it defaults to the API at `http://localhost:5000` and shows friendly retry states if the server is unreachable.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | No | ShebaSlot server base URL. Defaults to `http://localhost:5000`. Set to the Render server URL in production. |
| `NEXT_PUBLIC_IMGBB_API_KEY` | No | ImgBB API key enabling avatar photo upload on `/profile`. Without it, users paste an image URL. |
| `NEXT_PUBLIC_SHOW_DEMO_LOGINS` | No | Set to `false` to hide the demo-credentials hint box on the login page. |

## Features

- **Public:** animated hero with specialty + city search, featured specialists, department browsing, trust metrics, testimonial slider, clinics & departments directory, How It Works guide with FAQ, About page, contact form with support tickets, emergency helplines (999 / 16263) and Dhaka map.
- **Discovery & booking:** server-side search/filter/sort/pagination (department, city, fee range), doctor profiles with qualifications, BMDC registration, reviews and slots grouped by date, symptoms note, instant Book & Pay with double-booking (409) handling, wishlist hearts for patients.
- **Payments:** Stripe Checkout (test mode) via server-issued `paymentUrl` with server-side verification on the success page; SSLCommerz checkout stays wired for later; labelled demo checkout when no gateway keys are set, success/fail/cancel landing pages, Pay Now retry for unpaid bookings, payment history with downloadable **PDF invoices** (jsPDF: doctor + BMDC number, fee breakdown, transaction ID, Paid confirmation).
- **Patient dashboard:** appointment statuses, cancel with in-app confirm dialog, prescription/notes view, payment history, saved specialists.
- **Doctor (operator) dashboard:** analytics cards + monthly volume chart, slot create/edit/delete with overlap protection, patient queue with attendance, status advancement (Pending → Confirmed → In-Progress → Completed), prescription + notes editor.
- **Admin dashboard:** platform overview (revenue, users, doctors, pending approvals, top specialties, monthly chart), doctor verification (approve/reject/suspend/reactivate/verified badge with BMDC details), user role management, transaction audit, appointment audit, department management, support tickets.
- **AI Health Assistant:** symptom chat with suggested department badge and bookable doctor cards, typing indicator, prompt chips and a permanent safety disclaimer.
- **Auth: BetterAuth** — email/password with role-based dashboards, Google sign-in via the BetterAuth client (activates with server env keys), JWT-plugin bearer tokens, persistent sessions, profile editing with optional ImgBB avatar upload.
- **UX:** dark/light theme (persisted, no flash), **Bangla/English language toggle** (persisted, navbar), Sonner toasts and in-app confirm dialogs (no browser dialogs), loading skeletons, empty and error states with retry, fully responsive mobile + desktop.
- **Notifications & reminders:** navbar bell with unread count — booking reserved/confirmed, status changes, prescription-ready, cancellation and 24-hour appointment reminders for patients and doctors, mark read / mark all read.
- **Reviews:** patients rate (1–5 stars + comment) a doctor after a completed appointment (one review per appointment); doctor profiles show the live average rating and all reviews.
- **Prescription PDF:** patients and doctors download the prescription as a branded PDF (patient, doctor + BMDC, date, symptoms, medicines, notes, disclaimer) from the dashboard.

## Challenges & how they were solved

1. **Double-booking a slot** — two patients can tap the same slot at once. The client treats the server's `409` as a first-class outcome: it toasts a clear message, clears the selection and refetches fresh slots (`POST /api/appointments`, `GET /api/doctors/:id`). The same pattern guards doctor slot overlaps (`POST /api/slots`).
2. **Payment lifecycle across gateways** — one booking flow must support real Stripe/SSLCommerz redirects, a same-origin demo checkout, and retry after failure. The server returns `{ paymentUrl, mode }` from `POST /api/appointments` and `POST /api/payments/retry`; the client navigates accordingly, and `/payment/demo` confirms via `POST /api/payments/demo/confirm` before landing on success/fail/cancel pages. Unpaid bookings stay visible with a Pay Now retry.
3. **Role-guarded dashboards with persistent auth** — the BetterAuth JWT lives in `localStorage` (`caresync-token` / `caresync-user`) and revalidates via `GET /api/auth/me`. The shared `DashboardShell` waits for auth hydration before redirecting, sends logged-out users to `/login`, and bounces wrong-role users to their own dashboard with a toast — so refreshes never flash or misroute.
4. **Trust signals for medical data** — patients must see *why* a doctor is trustworthy. Profiles surface BMDC registration, qualifications, clinic and reviews (`GET /api/doctors/:id`), admin verification actions (`PUT /api/admin/doctors/:id/verify`) control the Verified badge, and every PDF invoice reprints the doctor's BMDC number next to the transaction ID.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (class-based dark mode) — teal/emerald + deep navy healthcare design
- **Framer Motion** hero animation, **Lucide** icons, **Sonner** toasts
- **jsPDF** client-side invoice generation
- Talks to the ShebaSlot Express/MongoDB server over the documented REST API (`NEXT_PUBLIC_API_URL`)
