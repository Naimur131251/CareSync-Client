"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import DoctorCard from "@/src/components/DoctorCard";
import { CardSkeleton, EmptyState, ErrorState } from "@/src/components/ui";
import { apiGet, apiPost } from "@/src/lib/api";
import { useAuth } from "@/src/lib/auth";
import type { Department, Doctor } from "@/src/lib/types";
const CITIES = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Cumilla", "Narayanganj", "Gazipur"];
function DoctorsInner() {
  const params = useSearchParams(); const router = useRouter(); const { user } = useAuth();
  const [search, setSearch] = useState(params.get("search") || "");
  const [department, setDepartment] = useState(params.get("department") || "");
  const [location, setLocation] = useState(params.get("location") || "");
  const [minFee, setMinFee] = useState(""); const [maxFee, setMaxFee] = useState("");
  const [sort, setSort] = useState("rating"); const [page, setPage] = useState(1);
  const [doctors, setDoctors] = useState<Doctor[]>([]); const [depts, setDepts] = useState<Department[]>([]);
  const [total, setTotal] = useState(0); const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    const q = new URLSearchParams({ page: String(page), limit: "12", sort });
    if (search) q.set("search", search); if (department) q.set("department", department);
    if (location) q.set("location", location); if (minFee) q.set("minFee", minFee); if (maxFee) q.set("maxFee", maxFee);
    try { const d = await apiGet(`/api/doctors?${q.toString()}`); setDoctors(d.doctors || []); setTotal(d.total || 0); setPages(d.pages || 1); }
    catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }, [search, department, location, minFee, maxFee, sort, page]);
  useEffect(() => { const id = setTimeout(load, 350); return () => clearTimeout(id); }, [load]);
  useEffect(() => { apiGet("/api/departments").then(d => setDepts(d.departments || [])).catch(() => {}); }, []);
  useEffect(() => { if (user?.role === "patient") apiGet("/api/wishlist").then(d => setSavedIds(d.doctorIds || [])).catch(() => {}); }, [user]);
  const toggleSave = async (doc: Doctor) => {
    if (!user) { toast.info("Please log in to save specialists."); router.push("/login"); return; }
    if (user.role !== "patient") { toast.info("Only patient accounts can save specialists."); return; }
    try { const d = await apiPost(`/api/wishlist/${doc.id}`); setSavedIds(d.doctorIds || []); toast.success(d.saved ? `${doc.name} saved.` : `${doc.name} removed from saved.`); }
    catch (e: any) { toast.error(e.message); }
  };
  const resetPage = (fn: () => void) => { fn(); setPage(1); };
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Find Specialists</h1>
    <p className="mt-2 text-slate-600 dark:text-slate-400">Verified doctors across Bangladesh — filter by department, city and fee, then book an open slot instantly.</p>
    <div className="card mt-8 p-5">
      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white"><SlidersHorizontal className="h-5 w-5 text-teal-600" /> Search & filters</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <label className="relative xl:col-span-2"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => resetPage(() => setSearch(e.target.value))} placeholder="Doctor name or specialty" className="input pl-9!" /></label>
        <select value={department} onChange={e => resetPage(() => setDepartment(e.target.value))} className="input"><option value="">All departments</option>{depts.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}</select>
        <select value={location} onChange={e => resetPage(() => setLocation(e.target.value))} className="input"><option value="">All cities</option>{CITIES.map(c => <option key={c}>{c}</option>)}</select>
        <div className="flex gap-2"><input type="number" min="0" value={minFee} onChange={e => resetPage(() => setMinFee(e.target.value))} placeholder="Min ৳" className="input" /><input type="number" min="0" value={maxFee} onChange={e => resetPage(() => setMaxFee(e.target.value))} placeholder="Max ৳" className="input" /></div>
        <select value={sort} onChange={e => resetPage(() => setSort(e.target.value))} className="input">
          <option value="rating">Sort: Top rated</option><option value="feeAsc">Sort: Fee low → high</option><option value="feeDesc">Sort: Fee high → low</option><option value="name">Sort: Name A–Z</option>
        </select>
      </div>
    </div>
    <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">{loading ? "Searching…" : `${total} specialist${total === 1 ? "" : "s"} found`}</p>
    <div className="mt-4">
      {loading ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      : error ? <ErrorState message={error} onRetry={load} />
      : doctors.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{doctors.map(d => <DoctorCard key={d.id} doctor={d} saved={savedIds.includes(d.id)} onToggleSave={toggleSave} />)}</div>
      : <EmptyState title="No specialists match your filters" sub="Try a different city, widen the fee range, or clear the department filter to see more doctors." />}
    </div>
    {pages > 1 && <div className="mt-10 flex items-center justify-center gap-2">
      <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-outline px-3!"><ChevronLeft className="h-4 w-4" /></button>
      {Array.from({ length: pages }).map((_, i) => <button key={i} onClick={() => setPage(i + 1)} className={page === i + 1 ? "btn-primary px-4!" : "btn-outline px-4!"}>{i + 1}</button>)}
      <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="btn-outline px-3!"><ChevronRight className="h-4 w-4" /></button>
    </div>}
  </div>;
}
export default function DoctorsPage() { return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}</div></div>}><DoctorsInner /></Suspense>; }
