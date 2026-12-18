"use client";
import Link from "next/link";
import { BadgeCheck, Heart, MapPin, Star, Building2 } from "lucide-react";
import type { Doctor } from "@/src/lib/types";
import { formatBDT } from "@/src/lib/format";
export default function DoctorCard({ doctor, saved, onToggleSave }: { doctor: Doctor; saved?: boolean; onToggleSave?: (d: Doctor) => void }) {
  return <article className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
    <div className="relative h-52 overflow-hidden bg-linear-to-br from-teal-100 to-emerald-50 dark:from-slate-800 dark:to-slate-900">
      {doctor.image ? <img src={doctor.image} alt={doctor.name} className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-5xl font-extrabold text-teal-600">{doctor.name?.[0] || "D"}</div>}
      {onToggleSave && <button onClick={() => onToggleSave(doctor)} aria-label="Save specialist" className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow transition hover:scale-110 dark:bg-slate-900/90"><Heart className={`h-5 w-5 ${saved ? "fill-rose-500 text-rose-500" : "text-slate-500"}`} /></button>}
      {doctor.verified && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-1 text-xs font-semibold text-white"><BadgeCheck className="h-3.5 w-3.5" /> Verified</span>}
    </div>
    <div className="flex flex-1 flex-col p-5">
      <div className="flex items-start justify-between gap-2"><h3 className="font-bold leading-snug text-slate-900 dark:text-white">{doctor.name}</h3>
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-600 dark:bg-amber-900/30"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{Number(doctor.rating || 0).toFixed(1)}<span className="font-normal text-slate-400">({doctor.reviewsCount || 0})</span></span></div>
      <p className="mt-1 text-sm font-medium text-teal-600 dark:text-teal-400">{doctor.specialty || doctor.department}</p>
      {doctor.qualifications && <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{doctor.qualifications}</p>}
      <div className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
        {(doctor.clinic) && <p className="flex items-center gap-1.5"><Building2 className="h-4 w-4 text-teal-500" /><span className="line-clamp-1">{doctor.clinic}</span></p>}
        {(doctor.city || doctor.location) && <p className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-teal-500" />{doctor.location || doctor.city}</p>}
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800" style={{ marginTop: "auto", paddingTop: "1rem" }}>
        <div><p className="text-xs text-slate-400">Consultation fee</p><p className="text-lg font-extrabold text-slate-900 dark:text-white">{formatBDT(doctor.fee)}</p></div>
        <Link href={`/doctors/${doctor.id}`} className="btn-primary px-4!">Book Now</Link>
      </div>
    </div></article>;
}
