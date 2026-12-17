"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CalendarCheck, ChevronLeft, ChevronRight, CreditCard, HeartPulse, MapPin, Search, ShieldCheck, Star, Stethoscope, Video } from "lucide-react";
import { toast } from "sonner";
import DoctorCard from "@/components/DoctorCard";
import { CardSkeleton, DeptIcon, ErrorState, SectionHeading, Skeleton } from "@/components/ui";
import { apiGet, apiPost } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Department, Doctor, Testimonial } from "@/lib/types";
const CITIES = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Cumilla", "Narayanganj", "Gazipur"];
export default function HomePage() {
  const router = useRouter(); const { user } = useAuth();
  const [search, setSearch] = useState(""); const [city, setCity] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]); const [depts, setDepts] = useState<Department[]>([]);
  const [stats, setStats] = useState<any>(null); const [testis, setTestis] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [slide, setSlide] = useState(0);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const load = async () => {
    setLoading(true); setError("");
    try {
      const [f, d, s, t] = await Promise.all([apiGet("/api/doctors/featured"), apiGet("/api/departments"), apiGet("/api/stats"), apiGet("/api/testimonials")]);
      setDoctors(f.doctors || []); setDepts(d.departments || []); setStats(s); setTestis(t.testimonials || []);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { if (user?.role === "patient") apiGet("/api/wishlist").then(d => setSavedIds(d.doctorIds || [])).catch(() => {}); }, [user]);
  useEffect(() => { if (testis.length < 2) return; const id = setInterval(() => setSlide(s => (s + 1) % testis.length), 5000); return () => clearInterval(id); }, [testis.length]);
  const onSearch = (e: FormEvent) => { e.preventDefault(); const q = new URLSearchParams(); if (search) q.set("search", search); if (city) q.set("location", city); router.push(`/doctors?${q.toString()}`); };
  const toggleSave = async (doc: Doctor) => {
    if (!user) { toast.info("Please log in to save specialists."); router.push("/login"); return; }
    if (user.role !== "patient") { toast.info("Only patient accounts can save specialists."); return; }
    try { const d = await apiPost(`/api/wishlist/${doc.id}`); setSavedIds(d.doctorIds || []); toast.success(d.saved ? `${doc.name} saved to your list.` : `${doc.name} removed from your list.`); }
    catch (e: any) { toast.error(e.message); }
  };
  const t = testis[slide];
  return <div>
    {/* Hero */}
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0a1628] via-[#0b2e3a] to-teal-800 text-white">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" /><div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold backdrop-blur"><ShieldCheck className="h-4 w-4 text-teal-300" /> BMDC-verified doctors across Bangladesh</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">Your health, <span className="bg-gradient-to-r from-teal-300 to-emerald-300 bg-clip-text text-transparent">in sync</span> with the right doctor.</h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-300">Find verified specialists, pick a real appointment slot, pay securely and consult — in clinic or by video — without queues, phone calls or guesswork.</p>
          <form onSubmit={onSearch} className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row">
            <label className="flex flex-1 items-center gap-2 px-3"><Search className="h-5 w-5 shrink-0 text-teal-600" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Doctor name or specialty — e.g. Cardiology" className="w-full py-2.5 text-sm text-slate-900 outline-none" /></label>
            <label className="flex items-center gap-2 border-t border-slate-100 px-3 sm:border-l sm:border-t-0"><MapPin className="h-5 w-5 shrink-0 text-teal-600" />
              <select value={city} onChange={e => setCity(e.target.value)} className="w-full bg-transparent py-2.5 text-sm text-slate-900 outline-none sm:w-36"><option value="">All cities</option>{CITIES.map(c => <option key={c}>{c}</option>)}</select></label>
            <button className="btn-primary !rounded-xl !px-6 !py-3">Search</button>
          </form>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
            <span className="flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-teal-300" /> Verified credentials</span>
            <span className="flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-teal-300" /> Secure SSLCommerz payment</span>
            <span className="flex items-center gap-1.5"><Video className="h-4 w-4 text-teal-300" /> Video & in-clinic visits</span>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative hidden lg:block">
          <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1000&q=80" alt="Doctor consulting a patient" className="h-[480px] w-full rounded-3xl object-cover shadow-2xl" />
          <div className="absolute -bottom-6 -left-6 flex items-center gap-3 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600"><CalendarCheck className="h-6 w-6" /></span>
            <div><p className="text-sm font-bold">Instant slot booking</p><p className="text-xs text-slate-500">No waiting-room queues</p></div>
          </div>
          <div className="absolute -right-4 top-8 flex items-center gap-3 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl">
            <Star className="h-6 w-6 fill-amber-400 text-amber-400" /><div><p className="text-sm font-bold">{stats ? `${stats.satisfaction}% satisfaction` : "Loved by patients"}</p><p className="text-xs text-slate-500">from real consultations</p></div>
          </div>
        </motion.div>
      </div>
    </section>

    {/* Stats */}
    <section className="mx-auto -mt-0 max-w-7xl px-4 py-12 sm:px-6">
      {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-28" />)}</div>
      : stats && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[[`${Number(stats.consultations || 0).toLocaleString()}+`, "Consultations completed"], [`${stats.satisfaction ?? "—"}%`, "Patient satisfaction"], [`${stats.doctors ?? "—"}+`, "Verified specialists"], [`${stats.clinics ?? "—"}+`, "Partner clinics & hospitals"]].map(([v, l]) =>
          <div key={l} className="card p-6 text-center"><p className="text-3xl font-extrabold text-teal-600 dark:text-teal-400">{v}</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{l}</p></div>)}
      </div>}
    </section>

    {error ? <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6"><ErrorState message={error} onRetry={load} /></section> : <>
    {/* Featured */}
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Featured Specialists" title="Top-rated doctors, ready to book" sub="Hand-picked, BMDC-verified specialists with real patient reviews and open slots this week." />
      {loading ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map(i => <CardSkeleton key={i} />)}</div>
      : doctors.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{doctors.slice(0, 8).map(d => <DoctorCard key={d.id} doctor={d} saved={savedIds.includes(d.id)} onToggleSave={toggleSave} />)}</div>
      : <p className="text-center text-slate-500">No featured specialists yet — browse all doctors instead.</p>}
      <div className="mt-10 text-center"><Link href="/doctors" className="btn-outline">View all specialists <ArrowRight className="h-4 w-4" /></Link></div>
    </section>

    {/* Departments */}
    <section className="bg-white py-16 dark:bg-slate-900/50"><div className="mx-auto max-w-7xl px-4 sm:px-6">
      <SectionHeading eyebrow="Browse by Department" title="Care for every part of you" sub="From cardiology to pediatrics — choose a department to see its specialists and open slots." />
      {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4,5,6,7,8].map(i => <Skeleton key={i} className="h-36" />)}</div>
      : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{depts.map(d =>
        <Link key={d.id} href={`/doctors?department=${encodeURIComponent(d.name)}`} className="card group p-6 transition hover:-translate-y-1 hover:border-teal-300 hover:shadow-lg">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-600/20"><DeptIcon name={d.icon || d.name} /></span>
          <h3 className="mt-4 font-bold text-slate-900 group-hover:text-teal-600 dark:text-white">{d.name}</h3>
          {d.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{d.description}</p>}
          <p className="mt-3 text-sm font-semibold text-teal-600 dark:text-teal-400">{d.doctorCount ?? 0} specialists →</p>
        </Link>)}</div>}
    </div></section>
    </>}
  </div>;
}
