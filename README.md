<div align="center">

  <h1><img src="https://raw.githubusercontent.com/Naimur131251/ShebaSlot/main/public/favicon.svg" width="30" height="30" alt="ShebaSlot logo" /> ShebaSlot</h1>
  <p><strong>Your health, in sync with the right doctor.</strong></p>
  <p>BMDC-verified healthcare appointment & telemedicine platform for Bangladesh.</p>

  <!-- Live Links Badges -->
  <p>
    <a href="https://shebaslot.vercel.app" target="_blank">
      <img src="https://img.shields.io/badge/%F0%9F%8C%90_Live_Client-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Client" />
    </a>
    <a href="https://caresync-server-mlr2.onrender.com" target="_blank">
      <img src="https://img.shields.io/badge/%F0%9F%9A%80_Live_Server-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black" alt="Live Server" />
    </a>
  </p>

  <!-- Tech Stack Badges -->
  <p>
    <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/BetterAuth-7C3AED?style=for-the-badge&logo=betterauth&logoColor=white" alt="BetterAuth" />
    <img src="https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white" alt="Stripe" />
  </p>

</div>

---

## 📖 Overview

**ShebaSlot** connects patients across Bangladesh with **BMDC-verified specialists** for seamless in-clinic and video consultations—eliminating waiting-room queues and phone-call guesswork.

- **Patients** search specialists, book real-time open slots, pay securely via **Stripe Checkout** *(SSLCommerz bKash/Nagad/cards wired via env)*, and download branded **PDF invoices & prescriptions**.
- **Doctors** manage appointment slots with overlap protection, run live patient queues, write digital prescriptions, and view analytics.
- **Admins** verify doctor credentials (BMDC), manage user roles, audit transactions, and resolve support tickets.
- **AI Health Assistant** analyzes symptoms (Bangla, Banglish & English) and recommends the right medical department and available doctors.

---

## 🔐 Demo Credentials

> 💡 *Click-to-fill demo accounts are visible on the login page unless `NEXT_PUBLIC_SHOW_DEMO_LOGINS=false`.*

| Role | Email | Password |
| :--- | :--- | :--- |
| 🛡️ **Admin** | `admin@shebaslot.com` | `Admin@123` |
| 👨‍⚕️ **Doctor / Operator** | `doctor@shebaslot.com` | `Doctor@123` |
| 🧑‍💼 **Patient** | `patient@shebaslot.com` | `Patient@123` |

---

## ✨ Key Features

<details open>
<summary><b>🌐 Public & Discovery Experience</b></summary>
<br>

- **Smart Search & Filtering:** Server-side filtering, sorting, and pagination by specialty, city *(Dhaka, Chattogram, Rajshahi, Khulna, Sylhet, etc.)*, consultation fee, and ratings.
- **Verified Doctor Profiles:** Displays qualifications, BMDC registration numbers, clinic details, patient reviews, and date-grouped open slots.
- **AI Health Assistant:** Interactive symptom checker with suggested department badges, bookable doctor cards, prompt chips, and medical disclaimers.
- **Bilingual & Theme Support:** Instant **বাংলা / English** toggle and flash-free **Dark / Light** mode persisted across sessions.
- **Emergency & Support:** Quick access to national helplines (`999` / `16263`), interactive Dhaka clinic map, FAQ guide, and support ticket submission.

</details>

<details open>
<summary><b>💳 Booking, Payments & PDF Generation</b></summary>
<br>

- **Real-Time Slot Locking:** Instant booking with race-condition (`409 Conflict`) handling to prevent double-booking.
- **Multi-Gateway Payment Flow:** Stripe Checkout integration with server-side session verification, retry support for unpaid bookings, and an automatic demo checkout fallback when gateway keys are omitted.
- **Instant PDF Invoices & Prescriptions:** Client-side `jsPDF` generation featuring doctor details, BMDC verification number, fee breakdown, transaction ID, medicines, and notes.

</details>

<details open>
<summary><b>📊 Role-Based Dashboards</b></summary>
<br>

- **🧑‍💼 Patient Dashboard:** Track appointment statuses, cancel bookings with confirmation dialogs, view prescriptions, download payment invoices, leave 1–5 star reviews, and save favorite doctors.
- **👨‍⚕️ Doctor Dashboard:** Monthly volume charts, KPI summary cards, slot scheduler with overlap prevention, live attendance queue (`Pending → Confirmed → In-Progress → Completed`), and prescription editor.
- **🛡️ Admin Dashboard:** Platform-wide revenue & growth analytics, BMDC doctor verification workflow (`Approve / Reject / Suspend`), role management, transaction/appointment audits, and ticket resolution.
- **🔔 Real-Time Notifications:** Navbar notification bell with unread badges for booking confirmations, status changes, prescription uploads, and 24-hour reminders.

</details>

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling & UI** | Tailwind CSS v4 (Teal/Emerald & Deep Navy theme), Framer Motion, Lucide Icons, Sonner Toasts |
| **Authentication** | BetterAuth (Email/Password, Google OAuth, JWT Bearer Tokens) |
| **Payments & Docs** | Stripe Checkout, SSLCommerz *(env-ready)*, jsPDF |
| **Backend API** | Node.js, Express, MongoDB (`NEXT_PUBLIC_API_URL`) |

---

## ⚙️ Local Setup & Installation

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Naimur131251/ShebaSlot.git
cd ShebaSlot
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env.local
```

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:5000` | Backend REST API base URL (Render URL in production). |
| `NEXT_PUBLIC_IMGBB_API_KEY` | No | — | ImgBB API key for profile avatar uploads on `/profile`. |
| `NEXT_PUBLIC_SHOW_DEMO_LOGINS` | No | `true` | Set to `false` to hide quick-fill demo credentials on `/login`. |

### 3. Run the Application
```bash
# Development mode (http://localhost:3000)
npm run dev

# Production build & start
npm run build && npm start
```
> **Note:** The client runs out-of-the-box with zero environment variables configured and displays graceful retry states if the local backend is offline. The server repository is [ShebaSlot-Server](https://github.com/Naimur131251/ShebaSlot-Server).

---

## 🧩 Engineering Challenges & Solutions

| Challenge | Architectural Solution |
| :--- | :--- |
| **1. Concurrent Double-Booking** | Treated HTTP `409` responses as a first-class UI flow—displaying a clear Sonner toast, resetting slot selection, and refetching live slots (`POST /api/appointments`, `GET /api/doctors/:id`). Applied identical overlap guards to doctor slot creation (`POST /api/slots`). |
| **2. Unified Multi-Gateway Payments** | Standardized checkout initiation via `{ paymentUrl, mode }` from `POST /api/appointments` and `POST /api/payments/retry`—seamlessly routing between Stripe, SSLCommerz, or `/payment/demo` while preserving retry options for unpaid bookings. |
| **3. Flash-Free Role Guarding** | Stored BetterAuth JWTs in `localStorage` and revalidated via `GET /api/auth/me`. `DashboardShell` waits for hydration before routing—preventing unauthorized access flashes and redirecting mismatched roles cleanly. |
| **4. Healthcare Trust & Verification** | Surfaced BMDC registration numbers across doctor profiles, admin verification controls (`PUT /api/admin/doctors/:id/verify`), and reprinted verified BMDC IDs alongside transaction IDs on every PDF invoice. |

---

<div align="center">
  <p>Made with ❤️ in Bangladesh · <strong>ShebaSlot © 2026</strong></p>
</div>
