"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CalendarCheck, ChevronLeft, ChevronRight, CreditCard, HeartPulse, MapPin, Search, ShieldCheck, Star, Stethoscope, Video } from "lucide-react";
import { toast } from "sonner";
import DoctorCard from "@/src/components/DoctorCard";
import { CardSkeleton, DeptIcon, ErrorState, SectionHeading, Skeleton } from "@/src/components/ui";
import { apiGet, apiPost } from "@/src/lib/api";
import { useAuth } from "@/src/lib/auth";
import { useLang } from "@/src/lib/i18n";
import type { Department, Doctor, Testimonial } from "@/src/lib/types";
const DEPT_STYLE: Record<string, { chip: string; card: string; pill: string; glow: string; arrow: string }> = {
  Cardiology: { chip: "from-rose-500 to-red-600 shadow-rose-600/30", card: "from-rose-50 via-white to-white hover:border-rose-300 dark:from-rose-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-rose-500/50", pill: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300", glow: "bg-rose-400/25", arrow: "bg-rose-500 group-hover:bg-rose-600" },
  Neurology: { chip: "from-violet-500 to-purple-700 shadow-violet-600/30", card: "from-violet-50 via-white to-white hover:border-violet-300 dark:from-violet-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-violet-500/50", pill: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300", glow: "bg-violet-400/25", arrow: "bg-violet-500 group-hover:bg-violet-600" },
  Pediatrics: { chip: "from-amber-400 to-orange-500 shadow-orange-500/30", card: "from-amber-50 via-white to-white hover:border-amber-300 dark:from-amber-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-amber-500/50", pill: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300", glow: "bg-amber-400/25", arrow: "bg-amber-500 group-hover:bg-amber-600" },
  Dermatology: { chip: "from-pink-500 to-rose-500 shadow-pink-600/30", card: "from-pink-50 via-white to-white hover:border-pink-300 dark:from-pink-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-pink-500/50", pill: "bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300", glow: "bg-pink-400/25", arrow: "bg-pink-500 group-hover:bg-pink-600" },
  Orthopedics: { chip: "from-sky-500 to-blue-600 shadow-sky-600/30", card: "from-sky-50 via-white to-white hover:border-sky-300 dark:from-sky-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-sky-500/50", pill: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300", glow: "bg-sky-400/25", arrow: "bg-sky-500 group-hover:bg-sky-600" },
  "General Medicine": { chip: "from-teal-500 to-emerald-600 shadow-teal-600/30", card: "from-teal-50 via-white to-white hover:border-teal-300 dark:from-teal-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-teal-500/50", pill: "bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300", glow: "bg-teal-400/25", arrow: "bg-teal-500 group-hover:bg-teal-600" },
  Ophthalmology: { chip: "from-cyan-500 to-sky-600 shadow-cyan-600/30", card: "from-cyan-50 via-white to-white hover:border-cyan-300 dark:from-cyan-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-cyan-500/50", pill: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300", glow: "bg-cyan-400/25", arrow: "bg-cyan-500 group-hover:bg-cyan-600" },
  Dentistry: { chip: "from-indigo-500 to-blue-700 shadow-indigo-600/30", card: "from-indigo-50 via-white to-white hover:border-indigo-300 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-indigo-500/50", pill: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300", glow: "bg-indigo-400/25", arrow: "bg-indigo-500 group-hover:bg-indigo-600" },
  Gastroenterology: { chip: "from-emerald-500 to-green-600 shadow-emerald-600/30", card: "from-emerald-50 via-white to-white hover:border-emerald-300 dark:from-emerald-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-emerald-500/50", pill: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300", glow: "bg-emerald-400/25", arrow: "bg-emerald-500 group-hover:bg-emerald-600" },
  Gynecology: { chip: "from-fuchsia-500 to-purple-600 shadow-fuchsia-600/30", card: "from-fuchsia-50 via-white to-white hover:border-fuchsia-300 dark:from-fuchsia-950/50 dark:via-slate-900 dark:to-slate-900 dark:hover:border-fuchsia-500/50", pill: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300", glow: "bg-fuchsia-400/25", arrow: "bg-fuchsia-500 group-hover:bg-fuchsia-600" },
};
const CITIES = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Cumilla", "Narayanganj", "Gazipur"];
export default function HomePage() {
  const router = useRouter(); const { user } = useAuth(); const { t } = useLang();
  const [search, setSearch] = useState(""); const [city, setCity] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]); const [depts, setDepts] = useState<Department[]>([]);
  const [stats, setStats] = useState<any>(null); const [testis, setTestis] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [slide, setSlide] = useState(0);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const load = async () => {
    setLoading(true); setError("");
    try {
      const [f, d, s, te] = await Promise.all([apiGet("/api/doctors/featured"), apiGet("/api/departments"), apiGet("/api/stats"), apiGet("/api/testimonials")]);
      setDoctors(f.doctors || []); setDepts(d.departments || []); setStats(s); setTestis(te.testimonials || []);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { if (user?.role === "patient") apiGet("/api/wishlist").then(d => setSavedIds(d.doctorIds || [])).catch(() => {}); }, [user]);
  useEffect(() => { if (testis.length < 2) return; const id = setInterval(() => setSlide(s => (s + 1) % testis.length), 5000); return () => clearInterval(id); }, [testis.length]);
  const onSearch = (e: FormEvent) => { e.preventDefault(); const q = new URLSearchParams(); if (search) q.set("search", search); if (city) q.set("location", city); router.push(`/doctors?${q.toString()}`); };
  const toggleSave = async (doc: Doctor) => {
    if (!user) { toast.info(t("common.loginToSave")); router.push("/login"); return; }
    if (user.role !== "patient") { toast.info(t("common.onlyPatientsSave")); return; }
    try { const d = await apiPost(`/api/wishlist/${doc.id}`); setSavedIds(d.doctorIds || []); toast.success(d.saved ? t("home.savedToList").replace("{name}", doc.name) : t("home.removedFromList").replace("{name}", doc.name)); }
    catch (e: any) { toast.error(e.message); }
  };
  const story = testis[slide];
  return <div>
    {/* Hero */}
    <section className="relative overflow-hidden bg-linear-to-br from-[#0a1628] via-[#0b2e3a] to-teal-800 text-white">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" /><div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold backdrop-blur"><ShieldCheck className="h-4 w-4 text-teal-300" /> {t("home.badge")}</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">{t("home.heroTitle1")}<span className="bg-linear-to-r from-teal-300 to-emerald-300 bg-clip-text text-transparent">{t("home.heroTitleAccent")}</span>{t("home.heroTitle2")}</h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-300">{t("home.heroSub")}</p>
          <form onSubmit={onSearch} className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row">
            <label className="flex flex-1 items-center gap-2 px-3"><Search className="h-5 w-5 shrink-0 text-teal-600" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("home.searchPlaceholder")} className="w-full py-2.5 text-sm text-slate-900 outline-none" /></label>
            <label className="flex items-center gap-2 border-t border-slate-100 px-3 sm:border-l sm:border-t-0"><MapPin className="h-5 w-5 shrink-0 text-teal-600" />
              <select value={city} onChange={e => setCity(e.target.value)} className="w-full bg-transparent py-2.5 text-sm text-slate-900 outline-none sm:w-36"><option value="">{t("common.allCities")}</option>{CITIES.map(c => <option key={c}>{c}</option>)}</select></label>
            <button className="btn-primary rounded-xl! px-6! py-3!">{t("common.search")}</button>
          </form>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
            <span className="flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-teal-300" /> {t("home.trustVerified")}</span>
            <span className="flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-teal-300" /> {t("home.trustPayment")}</span>
            <span className="flex items-center gap-1.5"><Video className="h-4 w-4 text-teal-300" /> {t("home.trustModes")}</span>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative hidden lg:block">
          <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1000&q=80" alt={t("home.heroImgAlt")} className="h-120 w-full rounded-3xl object-cover shadow-2xl" />
          <div className="absolute -bottom-6 -left-6 flex items-center gap-3 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600"><CalendarCheck className="h-6 w-6" /></span>
            <div><p className="text-sm font-bold">{t("home.instantBooking")}</p><p className="text-xs text-slate-500">{t("home.noQueues")}</p></div>
          </div>
          <div className="absolute -right-4 top-8 flex items-center gap-3 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl">
            <Star className="h-6 w-6 fill-amber-400 text-amber-400" /><div><p className="text-sm font-bold">{stats ? t("home.satisfaction").replace("{value}", String(stats.satisfaction)) : t("home.lovedByPatients")}</p><p className="text-xs text-slate-500">{t("home.fromReal")}</p></div>
          </div>
        </motion.div>
      </div>
    </section>

    {/* Stats */}
    <section className="mx-auto mt-0 max-w-7xl px-4 py-12 sm:px-6">
      {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-28" />)}</div>
      : stats && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[[`${Number(stats.consultations || 0).toLocaleString()}+`, "home.statConsultations"], [`${stats.satisfaction ?? "—"}%`, "home.statSatisfaction"], [`${stats.doctors ?? "—"}+`, "home.statDoctors"], [`${stats.clinics ?? "—"}+`, "home.statClinics"]].map(([v, l]) =>
          <div key={l} className="card p-6 text-center"><p className="text-3xl font-extrabold text-teal-600 dark:text-teal-400">{v}</p><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t(l)}</p></div>)}
      </div>}
    </section>

    {error ? <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6"><ErrorState message={error} onRetry={load} /></section> : <>
    {/* Featured */}
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow={t("home.featuredEyebrow")} title={t("home.featuredTitle")} sub={t("home.featuredSub")} />
      {loading ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map(i => <CardSkeleton key={i} />)}</div>
      : doctors.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{doctors.slice(0, 6).map(d => <DoctorCard key={d.id} doctor={d} saved={savedIds.includes(d.id)} onToggleSave={toggleSave} />)}</div>
      : <p className="text-center text-slate-500">{t("home.noFeatured")}</p>}
      <div className="mt-10 text-center"><Link href="/doctors" className="btn-outline">{t("home.viewAllSpecialists")} <ArrowRight className="h-4 w-4" /></Link></div>
    </section>

    {/* Departments */}
    <section className="bg-white py-16 dark:bg-slate-900/50"><div className="mx-auto max-w-7xl px-4 sm:px-6">
      <SectionHeading eyebrow={t("home.deptEyebrow")} title={t("home.deptTitle")} sub={t("home.deptSub")} />
      {loading ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">{[1,2,3,4,5,6,7,8,9,10].map(i => <Skeleton key={i} className="h-56 rounded-3xl" />)}</div>
      : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">{depts.map(d => { const st = DEPT_STYLE[d.name] || DEPT_STYLE["General Medicine"]; return (
        <Link key={d.id} href={`/doctors?department=${encodeURIComponent(d.name)}`} className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-linear-to-b p-5 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl dark:border-slate-800 ${st.card}`}>
          <span className={`absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl transition duration-300 group-hover:scale-150 ${st.glow}`} />
          <span className="absolute -bottom-4 -right-3 rotate-12 text-slate-900/5 transition duration-300 group-hover:rotate-6 group-hover:scale-110 dark:text-white/5"><DeptIcon name={d.icon || d.name} className="h-24 w-24" /></span>
          <span className={`relative flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-lg transition duration-300 group-hover:-rotate-6 group-hover:scale-110 ${st.chip}`}><DeptIcon name={d.icon || d.name} className="h-8 w-8" /></span>
          <h3 className="relative mt-4 text-lg font-extrabold leading-snug text-slate-900 dark:text-white">{d.name}</h3>
          {d.description && <p className="relative mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{d.description}</p>}
          <span className="relative mt-auto flex items-center justify-between pt-5">
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${st.pill}`}>{d.doctorCount ?? 0} {t("common.specialists")}</span>
            <span className={`flex h-9 w-9 items-center justify-center rounded-full text-white shadow-md transition duration-300 group-hover:translate-x-1 ${st.arrow}`}><ArrowRight className="h-4.5 w-4.5" /></span>
          </span>
        </Link>); })}</div>}
    </div></section>

    {/* How it works */}
    <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6">
      <SectionHeading eyebrow={t("home.howEyebrow")} title={t("home.howTitle")} sub={t("home.howSub")} />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[[Search, "home.step1Title", "home.step1Text"],
          [CalendarCheck, "home.step2Title", "home.step2Text"],
          [CreditCard, "home.step3Title", "home.step3Text"],
          [Stethoscope, "home.step4Title", "home.step4Text"]].map(([Icon, title, text]: any) =>
          <div key={title} className="card h-full p-6"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Icon className="h-6 w-6" /></span><h3 className="mt-4 font-bold text-slate-900 dark:text-white">{t(title)}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t(text)}</p></div>)}
      </div>
      <div className="mt-10 text-center"><Link href="/how-it-works" className="btn-outline">{t("home.seeGuide")} <ArrowRight className="h-4 w-4" /></Link></div>
    </section>

    {/* Testimonials */}
    {testis.length > 0 && <section className="bg-linear-to-br from-teal-700 to-emerald-700 py-16 text-white"><div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-teal-200">{t("home.storiesEyebrow")}</p>
      <h2 className="mt-2 text-3xl font-extrabold">{t("home.storiesTitle")}</h2>
      {story && <div key={story.id} className="mt-8">
        <div className="flex justify-center gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-5 w-5 ${i < (story.rating || 5) ? "fill-amber-300 text-amber-300" : "text-white/40"}`} />)}</div>
        <blockquote className="mx-auto mt-5 max-w-2xl text-xl leading-relaxed">“{story.text}”</blockquote>
        <p className="mt-5 font-bold">{story.name}{story.location ? ` · ${story.location}` : ""}</p>
        {story.doctorName && <p className="text-sm text-teal-100">{t("home.consulted").replace("{name}", story.doctorName)}</p>}
      </div>}
      <div className="mt-8 flex items-center justify-center gap-4">
        <button aria-label={t("home.prevStory")} onClick={() => setSlide((slide - 1 + testis.length) % testis.length)} className="rounded-full bg-white/15 p-2.5 transition hover:bg-white/30"><ChevronLeft className="h-5 w-5" /></button>
        <div className="flex gap-2">{testis.map((x, i) => <button key={x.id} aria-label={t("home.storyN").replace("{n}", String(i + 1))} onClick={() => setSlide(i)} className={`h-2 rounded-full transition-all ${i === slide ? "w-7 bg-white" : "w-2 bg-white/40"}`} />)}</div>
        <button aria-label={t("home.nextStory")} onClick={() => setSlide((slide + 1) % testis.length)} className="rounded-full bg-white/15 p-2.5 transition hover:bg-white/30"><ChevronRight className="h-5 w-5" /></button>
      </div>
    </div></section>}

    {/* CTA */}
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-[#0a1628] px-6 py-14 text-center text-white sm:px-12">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-teal-500/25 blur-3xl" />
        <HeartPulse className="relative mx-auto h-12 w-12 text-teal-400" />
        <h2 className="relative mx-auto mt-4 max-w-2xl text-3xl font-extrabold sm:text-4xl">{t("home.ctaTitle")}</h2>
        <p className="relative mx-auto mt-3 max-w-xl text-slate-300">{t("home.ctaSub")}</p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/ai-assistant" className="btn-primary px-7! py-3!">{t("home.askAi")}</Link>
          <Link href="/doctors" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-7 py-3 text-sm font-semibold transition hover:bg-white/10">{t("common.browseSpecialists")}</Link>
        </div>
      </div>
    </section></>}
  </div>;
}
