"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Building2, MapPin, Phone, Star } from "lucide-react";
import { CardSkeleton, DeptCard, EmptyState, ErrorState, SectionHeading, Skeleton } from "@/src/components/ui";
import { PageEnter, Reveal, Stagger, StaggerItem } from "@/src/components/Animate";
import { apiGet } from "@/src/lib/api";
import { useLang } from "@/src/lib/i18n";
import type { Clinic, Department } from "@/src/lib/types";
export default function ClinicsPage() {
  const { t } = useLang();
  const [depts, setDepts] = useState<Department[]>([]); const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const [d, c] = await Promise.all([apiGet("/api/departments"), apiGet("/api/clinics")]); setDepts(d.departments || []); setClinics(c.clinics || []); }
    catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  return <PageEnter className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{t("nav.clinics")}</h1>
    <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">{t("clinics.sub")}</p>
    {error ? <div className="mt-10"><ErrorState message={error} onRetry={load} /></div> : <>
    <section className="mt-12">
      <Reveal><SectionHeading eyebrow={t("clinics.deptEyebrow")} title={t("clinics.deptTitle")} /></Reveal>
      {loading ? <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-5">{Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-56" />)}</div>
      : depts.length ? <Stagger className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-5">{depts.map(d => <StaggerItem key={d.id} className="h-full"><DeptCard dept={d} /></StaggerItem>)}</Stagger>
      : <EmptyState title={t("clinics.noDeptTitle")} sub={t("clinics.noDeptSub")} />}
    </section>
    <section className="mt-16">
      <Reveal><SectionHeading eyebrow={t("clinics.partnerEyebrow")} title={t("clinics.partnerTitle")} sub={t("clinics.partnerSub")} /></Reveal>
      {loading ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      : clinics.length ? <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{clinics.map(c =>
        <StaggerItem key={c.id} className="h-full"><article className="card flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
          <div className="relative h-44 bg-linear-to-br from-teal-100 to-emerald-50 dark:from-slate-800 dark:to-slate-900">
            {c.image ? <img src={c.image} alt={c.name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><Building2 className="h-14 w-14 text-teal-500" /></div>}
            {c.rating != null && <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-amber-600 shadow dark:bg-slate-900/90"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{Number(c.rating).toFixed(1)}</span>}
          </div>
          <div className="flex flex-1 flex-col p-5">
            <h3 className="font-bold text-slate-900 dark:text-white">{c.name}</h3>
            <div className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
              {(c.address || c.city) && <p className="flex items-start gap-1.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />{[c.address, c.city].filter(Boolean).join(", ")}</p>}
              {c.phone && <p className="flex items-center gap-1.5"><Phone className="h-4 w-4 shrink-0 text-teal-500" />{c.phone}</p>}
            </div>
            {!!c.departments?.length && <div className="mt-3 flex flex-wrap gap-1.5">{c.departments.map(d => <span key={d} className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">{d}</span>)}</div>}
            <Link href={`/doctors?location=${encodeURIComponent(c.city || "")}`} className="mt-auto pt-5 text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400">{t("clinics.findDoctorsIn").replace("{city}", c.city || t("clinics.thisCity"))}</Link>
          </div>
        </article></StaggerItem>)}</Stagger>
      : <EmptyState title={t("clinics.noClinicsTitle")} sub={t("clinics.noClinicsSub")} />}
    </section></>}
  </PageEnter>;
}
