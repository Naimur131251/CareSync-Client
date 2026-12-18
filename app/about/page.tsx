"use client";
import Link from "next/link";
import { Award, Eye, HeartHandshake, ShieldCheck, Target } from "lucide-react";
import { SectionHeading } from "@/components/ui";
const TEAM = [
  { name: "Prof. Dr. Farhana Rahman", role: "Chief Medical Advisor · Cardiology", img: "https://i.pravatar.cc/300?img=47", bio: "MBBS, MD (Cardiology). Former head of cardiology at a national institute; oversees CareSync clinical standards and doctor verification." },
  { name: "Dr. Tanvir Hasan", role: "Clinical Operations Lead", img: "https://i.pravatar.cc/300?img=12", bio: "MBBS, MPH. Builds chamber and telemedicine workflows with partner hospitals from Dhaka to Sylhet." },
  { name: "Dr. Nusrat Jahan", role: "Head of Patient Safety", img: "https://i.pravatar.cc/300?img=44", bio: "MBBS, FCPS (Medicine). Reviews prescriptions quality, patient feedback and our AI assistant's safety guardrails." },
  { name: "Engr. Ariful Islam", role: "Chief Technology Officer", img: "https://i.pravatar.cc/300?img=13", bio: "Leads the CareSync platform — real-time slot booking, SSLCommerz payments and secure health records." },
];
const PARTNERS = ["Square Hospital, Dhaka", "United Hospital, Dhaka", "Evercare Hospital, Chattogram", "Popular Diagnostic Centre", "Ibn Sina Hospital", "Labaid Specialized Hospital", "Bangladesh Specialized Hospital", "Green Life Medical College Hospital"];
const STANDARDS = [
  [ShieldCheck, "BMDC verification for every doctor", "No profile goes live until an admin checks the doctor's Bangladesh Medical & Dental Council registration. The registration number is shown on the profile and printed on every invoice."],
  [Award, "Real reviews, real consultations", "Ratings come from completed CareSync appointments only. We never buy, edit or hide patient feedback."],
  [HeartHandshake, "Transparent fees, no surprises", "The fee you see on the slot is the fee you pay. Secure SSLCommerz checkout, instant PDF invoice, and a clear cancellation path from your dashboard."],
  [Target, "AI with guardrails", "Our AI Health Assistant suggests departments and doctors — it never diagnoses or prescribes, and it always directs emergencies to 999."],
];
export default function AboutPage() {
  return <div>
    <section className="bg-gradient-to-br from-[#0a1628] via-[#0b2e3a] to-teal-800 py-16 text-white">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-300">About CareSync</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Specialist care, without the waiting room</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate-300">In Bangladesh, seeing the right specialist often means phone calls, serial numbers and hours in a crowded chamber. CareSync replaces all of that with verified doctors, real open slots and secure online payment.</p>
      </div>
    </section>
    <section className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 md:grid-cols-2">
      <div className="card p-8"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Eye className="h-6 w-6" /></span>
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Our Vision</h2>
        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">A Bangladesh where anyone — in Dhaka or in a village in Kurigram — can reach a verified specialist in minutes, understand exactly what they are paying for, and keep their prescriptions and health history safely in one place.</p></div>
      <div className="card p-8"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Target className="h-6 w-6" /></span>
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Our Mission</h2>
        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">To verify every doctor through BMDC registration, publish only genuine appointment slots, make payment safe and instant through SSLCommerz, and guide patients to the right department with responsible AI — so care starts sooner and trust comes standard.</p></div>
    </section>
    <section className="bg-white py-14 dark:bg-slate-900/50"><div className="mx-auto max-w-7xl px-4 sm:px-6">
      <SectionHeading eyebrow="Advisory Team" title="Guided by clinicians, built by engineers" sub="Our medical advisors set the clinical bar; our product team makes sure meeting it feels effortless." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{TEAM.map(m =>
        <article key={m.name} className="card flex h-full flex-col p-6 text-center transition hover:-translate-y-1 hover:shadow-lg">
          <img src={m.img} alt={m.name} className="mx-auto h-24 w-24 rounded-full object-cover ring-4 ring-teal-100 dark:ring-teal-900/40" />
          <h3 className="mt-4 font-bold text-slate-900 dark:text-white">{m.name}</h3>
          <p className="mt-0.5 text-sm font-medium text-teal-600 dark:text-teal-400">{m.role}</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{m.bio}</p>
        </article>)}</div>
    </div></section>
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <SectionHeading eyebrow="Clinical Standards" title="How we keep care trustworthy" />
      <div className="grid gap-6 md:grid-cols-2">{STANDARDS.map(([Icon, title, text]: any) =>
        <div key={title} className="card flex h-full gap-4 p-6"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-600/20"><Icon className="h-6 w-6" /></span>
        <div><h3 className="font-bold text-slate-900 dark:text-white">{title}</h3><p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p></div></div>)}</div>
    </section>
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <SectionHeading eyebrow="Partner Centres" title="Hospitals & diagnostic centres we work with" sub="Our specialists hold chambers at trusted facilities across the country." />
      <div className="flex flex-wrap justify-center gap-3">{PARTNERS.map(p => <span key={p} className="card px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{p}</span>)}</div>
      <div className="mt-14 rounded-3xl bg-gradient-to-r from-teal-700 to-emerald-700 px-6 py-10 text-center text-white">
        <h2 className="text-2xl font-extrabold sm:text-3xl">Join thousands of patients already in sync</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/doctors" className="rounded-xl bg-white px-7 py-3 text-sm font-bold text-teal-700 shadow transition hover:bg-teal-50">Find a Specialist</Link>
          <Link href="/register" className="rounded-xl border border-white/40 px-7 py-3 text-sm font-bold transition hover:bg-white/10">Join as a Doctor</Link>
        </div>
      </div>
    </section>
  </div>;
}
