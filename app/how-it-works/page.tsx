"use client";
import Link from "next/link";
import { useState } from "react";
import { CalendarCheck, ChevronDown, CreditCard, FileText, Search, ShieldCheck, Sparkles, Stethoscope, UserPlus, Video } from "lucide-react";
import { SectionHeading } from "@/components/ui";
const PATIENT = [
  [UserPlus, "Create your free account", "Register with your name and email in under a minute. Your appointments, prescriptions, invoices and saved specialists all live in one dashboard."],
  [Search, "Find the right specialist", "Search by specialty, city, fee or rating. Every doctor profile shows qualifications, BMDC registration number, chamber and real patient reviews — no guesswork."],
  [CalendarCheck, "Pick a real open slot", "Doctors publish their own chamber and video-call slots. What you see is genuinely available, updated in real time — if someone books it first, we tell you instantly."],
  [CreditCard, "Pay securely online", "Checkout runs through SSLCommerz, Bangladesh's leading payment gateway: bKash, Nagad, Rocket, debit/credit cards and net banking. You get a downloadable PDF invoice with the doctor's BMDC number."],
  [Video, "Consult & get your prescription", "Join by video from home or visit the chamber at your slot time. Afterwards your prescription and doctor's notes appear in your dashboard, ready to download or show at any pharmacy."],
];
const DOCTOR = [
  [UserPlus, "Register as a doctor", "Sign up with your department, chamber, consultation fee, qualifications and BMDC registration number."],
  [ShieldCheck, "Admin verification", "Our team checks your BMDC registration before your profile goes live, so patients can trust the Verified badge."],
  [CalendarCheck, "Publish your slots", "Create chamber or video slots with your own dates, times and fee. Overlapping slots are blocked automatically."],
  [Stethoscope, "See your patient queue", "Patients arrive in your queue with their symptoms already noted. Mark attendance, advance the visit status and write the prescription in-app."],
  [FileText, "Track earnings & analytics", "Your dashboard shows total appointments, revenue, average rating and monthly volume — no spreadsheet needed."],
];
const FAQS = [
  ["How do I pay for an appointment?", "After choosing a slot you are taken to secure SSLCommerz checkout, where you can pay with bKash, Nagad, Rocket, any debit/credit card or net banking. Your slot is confirmed the moment payment succeeds, and a PDF invoice is saved in your dashboard."],
  ["What if payment fails or I cancel?", "If payment fails or you cancel checkout, the appointment stays Pending/Unpaid and the slot is not confirmed. You can retry payment anytime from My Appointments with the Pay Now button, or cancel the booking with one tap."],
  ["Can I cancel a confirmed appointment?", "Yes. From your patient dashboard you can cancel any Pending or Confirmed appointment. The slot is released back to the doctor's schedule immediately. Refunds for paid bookings are processed to the original payment method."],
  ["Are the doctors really verified?", "Every doctor registers with a BMDC (Bangladesh Medical & Dental Council) registration number, and an admin verifies it before the profile is approved. Verified doctors carry the teal Verified badge and their BMDC number is printed on your invoice."],
  ["What does the AI Health Assistant do?", "You describe your symptoms in plain words; the assistant suggests which department to see and shows matching verified doctors you can book. It gives general guidance only — it never diagnoses, and it always shows a safety disclaimer. For emergencies, call 999."],
  ["Do I need to visit the clinic, or can I consult from home?", "Both options exist. Each slot is labelled Video or In-clinic, so you choose what suits you. Video slots are ideal for follow-ups and reports review; physical examination needs are best handled in chamber."],
  ["I'm a doctor. How do I join?", "Register with the Doctor / Operator role and fill in your department, fee, clinic, city, BMDC number and qualifications. An admin reviews and approves your profile, after which you can publish slots and receive patients."],
];
function Steps({ items }: { items: any[] }) {
  return <div className="space-y-4">{items.map(([Icon, title, text], i) =>
    <div key={title} className="card flex gap-4 p-5 sm:p-6">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 font-bold text-white shadow-md shadow-teal-600/20"><Icon className="h-6 w-6" /></span>
      <div><h3 className="font-bold text-slate-900 dark:text-white"><span className="mr-1.5 text-teal-600 dark:text-teal-400">{i + 1}.</span>{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p></div>
    </div>)}</div>;
}
export default function HowItWorksPage() {
  const [tab, setTab] = useState<"patient" | "doctor">("patient");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <div className="text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">How It Works</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Healthcare without the queue</h1>
      <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-400">CareSync connects patients with BMDC-verified specialists across Bangladesh. Real slots, secure payment, prescriptions in your dashboard.</p>
    </div>
    <div className="mx-auto mt-8 flex w-fit rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
      {(["patient", "doctor"] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-xl px-6 py-2.5 text-sm font-semibold capitalize transition ${tab === t ? "bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow" : "text-slate-600 hover:text-teal-600 dark:text-slate-300"}`}>For {t}s</button>)}
    </div>
    <div className="mt-8"><Steps items={tab === "patient" ? PATIENT : DOCTOR} /></div>

    <div className="mt-12 grid gap-6 md:grid-cols-2">
      <div className="card p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><CreditCard className="h-6 w-6" /></span>
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Payments, explained</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <li>Checkout is powered by <strong>SSLCommerz</strong> — bKash, Nagad, Rocket, cards and net banking.</li>
          <li>Your slot is held while you pay and confirmed instantly on success.</li>
          <li>Failed or cancelled payments leave the booking Pending — retry anytime with Pay Now.</li>
          <li>Every paid booking gets a <strong>PDF invoice</strong> with doctor details and BMDC registration.</li>
        </ul>
      </div>
      <div className="card p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Sparkles className="h-6 w-6" /></span>
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">AI Health Assistant</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">Not sure whether your knee pain needs Orthopedics or Rheumatology? Describe your symptoms and the assistant suggests the right department with matching verified doctors to book. It offers general guidance only and never replaces a doctor&apos;s diagnosis.</p>
        <Link href="/ai-assistant" className="btn-primary mt-5">Try the AI Assistant</Link>
      </div>
    </div>

    <section className="mt-16">
      <SectionHeading eyebrow="FAQ" title="Questions, answered" />
      <div className="space-y-3">{FAQS.map(([q, a], i) =>
        <div key={q} className="card overflow-hidden">
          <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-slate-900 dark:text-white">{q}<ChevronDown className={`h-5 w-5 shrink-0 text-teal-600 transition-transform ${openFaq === i ? "rotate-180" : ""}`} /></button>
          {openFaq === i && <p className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{a}</p>}
        </div>)}</div>
    </section>
    <div className="mt-14 rounded-3xl bg-gradient-to-r from-teal-700 to-emerald-700 px-6 py-10 text-center text-white">
      <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to feel better?</h2>
      <p className="mx-auto mt-2 max-w-lg text-teal-50">Book a verified specialist in the next two minutes.</p>
      <Link href="/doctors" className="mt-6 inline-block rounded-xl bg-white px-7 py-3 text-sm font-bold text-teal-700 shadow transition hover:bg-teal-50">Find a Specialist</Link>
    </div>
  </div>;
}
