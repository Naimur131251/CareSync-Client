"use client";
import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, Building2, Clock, GraduationCap, Heart, MapPin, Star } from "lucide-react";
import type { Doctor } from "@/src/lib/types";
import { formatBDT } from "@/src/lib/format";
import { useLang } from "@/src/lib/i18n";
import { DeptIcon } from "@/src/components/ui";
import DoctorAvatar, { deptGradient, realPhoto } from "@/src/components/DoctorAvatar";

export default function DoctorCard({ doctor, saved, onToggleSave }: { doctor: Doctor; saved?: boolean; onToggleSave?: (d: Doctor) => void }) {
  const { t } = useLang();
  const [imgFailed, setImgFailed] = useState(false);
  const photo = imgFailed ? "" : realPhoto(doctor.image);
  const rating = Number(doctor.avgRating ?? doctor.rating ?? 0);
  const reviews = doctor.reviewCount ?? doctor.reviewsCount ?? 0;
  return (
    <article className="card group flex h-full flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1.5 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-600/10 dark:hover:border-teal-700">
      {/* Photo banner (initials monogram only if no image) */}
      <div className={`relative h-64 overflow-hidden bg-linear-to-br ${deptGradient(doctor.department, doctor.name)}`}>
        {photo ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={doctor.name} onError={() => setImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-top transition duration-500 group-hover:scale-105" />
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/45 to-transparent" />
          </>
        ) : (
          <>
            <span aria-hidden className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/15" />
            <span aria-hidden className="absolute -left-10 bottom-0 h-28 w-28 rounded-full bg-black/10" />
            <DeptIcon name={doctor.department} className="absolute bottom-4 right-5 h-14 w-14 text-white/25" />
            <div className="absolute inset-0 flex items-center justify-center">
              <DoctorAvatar name={doctor.name} department={doctor.department} image={doctor.image}
                className="h-28 w-28 text-4xl ring-4 ring-white/90 shadow-lg dark:ring-slate-900/80" />
            </div>
          </>
        )}
        <div className="relative flex items-start justify-between p-4">
          {doctor.verified
            ? <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-teal-700 shadow"><BadgeCheck className="h-3.5 w-3.5" /> {t("common.verified")}</span>
            : <span />}
          {onToggleSave && (
            <button onClick={() => onToggleSave(doctor)} aria-label={t("card.saveAria")} className="rounded-full bg-white/95 p-2 shadow transition hover:scale-110 dark:bg-slate-900/90">
              <Heart className={`h-5 w-5 ${saved ? "fill-rose-500 text-rose-500" : "text-slate-500"}`} />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-5 pb-5">
        <div className="relative z-10 -mt-5 flex justify-center">
          <span className="relative inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white shadow dark:bg-white dark:text-slate-900">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {rating.toFixed(1)}
            <span className="font-medium opacity-70">({reviews} {t("common.reviews")})</span>
          </span>
        </div>
        <h3 className="mt-3 text-center text-lg font-extrabold leading-snug text-slate-900 dark:text-white">{doctor.name}</h3>
        <p className="mt-1.5 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
            <DeptIcon name={doctor.department} className="h-3.5 w-3.5" />
            {doctor.specialty || doctor.department}
          </span>
        </p>
        {doctor.qualifications && (
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
            <GraduationCap className="h-4 w-4 shrink-0 text-teal-500" />
            <span className="line-clamp-1">{doctor.qualifications}</span>
          </p>
        )}

        <div className="mb-4 mt-4 space-y-2 rounded-2xl bg-slate-50 p-3.5 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
          {doctor.clinic && (
            <p className="flex items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
              <span className="line-clamp-1 font-medium">{doctor.clinic}</span>
            </p>
          )}
          {(doctor.location || doctor.city) && (
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
              <span className="line-clamp-1">{doctor.location || doctor.city}</span>
            </p>
          )}
          {doctor.experience && (
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
              <span>{doctor.experience} {t("card.experience")}</span>
            </p>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800" style={{ marginTop: "auto", paddingTop: "1rem" }}>
          <div>
            <p className="text-xs font-medium text-slate-400">{t("common.fee")}</p>
            <p className="text-xl font-extrabold leading-tight text-slate-900 dark:text-white">{formatBDT(doctor.fee)}</p>
          </div>
          <Link href={`/doctors/${doctor.id}`} className="btn-primary mb-0.5 shrink-0 px-5! py-3!">{t("card.bookNow")}</Link>
        </div>
      </div>
    </article>
  );
}
