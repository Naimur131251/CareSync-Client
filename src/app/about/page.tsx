"use client";
import Link from "next/link";
import { Award, Eye, HeartHandshake, ShieldCheck, Target } from "lucide-react";
import { SectionHeading } from "@/src/components/ui";
import DoctorAvatar from "@/src/components/DoctorAvatar";
import { PageEnter, Reveal, Stagger, StaggerItem } from "@/src/components/Animate";
import { useLang } from "@/src/lib/i18n";
const TEAM = [
  { name: "Prof. Dr. Farhana Rahman", role: "about.team1Role", bio: "about.team1Bio" },
  { name: "Dr. Tanvir Hasan", role: "about.team2Role", bio: "about.team2Bio" },
  { name: "Dr. Nusrat Jahan", role: "about.team3Role", bio: "about.team3Bio" },
  { name: "Engr. Ariful Islam", role: "about.team4Role", bio: "about.team4Bio" },
];
const PARTNERS = ["Square Hospital, Dhaka", "United Hospital, Dhaka", "Evercare Hospital, Chattogram", "Popular Diagnostic Centre", "Ibn Sina Hospital", "Labaid Specialized Hospital", "Bangladesh Specialized Hospital", "Green Life Medical College Hospital"];
const STANDARDS = [
  [ShieldCheck, "about.std1Title", "about.std1Text"],
  [Award, "about.std2Title", "about.std2Text"],
  [HeartHandshake, "about.std3Title", "about.std3Text"],
  [Target, "about.std4Title", "about.std4Text"],
];
export default function AboutPage() {
  const { t } = useLang();
  return <PageEnter>
    <section className="bg-linear-to-br from-[#0a1628] via-[#0b2e3a] to-teal-800 py-16 text-white">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-300">{t("about.eyebrow")}</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{t("about.title")}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate-300">{t("about.sub")}</p>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><Stagger className="grid gap-6 md:grid-cols-2">
      <StaggerItem className="h-full"><div className="card h-full p-8"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Eye className="h-6 w-6" /></span>
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{t("about.visionTitle")}</h2>
        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">{t("about.visionText")}</p></div></StaggerItem>
      <StaggerItem className="h-full"><div className="card h-full p-8"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Target className="h-6 w-6" /></span>
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{t("about.missionTitle")}</h2>
        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">{t("about.missionText")}</p></div></StaggerItem>
    </Stagger></section>
    <section className="bg-white py-14 dark:bg-slate-900/50"><div className="mx-auto max-w-7xl px-4 sm:px-6">
      <Reveal><SectionHeading eyebrow={t("about.teamEyebrow")} title={t("about.teamTitle")} sub={t("about.teamSub")} /></Reveal>
      <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{TEAM.map(m =>
        <StaggerItem key={m.name} className="h-full"><article className="card flex h-full flex-col p-6 text-center transition hover:-translate-y-1 hover:shadow-lg">
          <DoctorAvatar name={m.name} className="mx-auto h-24 w-24 text-3xl ring-4 ring-teal-100 dark:ring-teal-900/40" />
          <h3 className="mt-4 font-bold text-slate-900 dark:text-white">{m.name}</h3>
          <p className="mt-0.5 text-sm font-medium text-teal-600 dark:text-teal-400">{t(m.role)}</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t(m.bio)}</p>
        </article></StaggerItem>)}</Stagger>
    </div></section>
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <Reveal><SectionHeading eyebrow={t("about.standardsEyebrow")} title={t("about.standardsTitle")} /></Reveal>
      <Stagger className="grid gap-6 md:grid-cols-2">{STANDARDS.map(([Icon, title, text]: any) =>
        <StaggerItem key={title} className="h-full"><div className="card flex h-full gap-4 p-6"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-teal-500 to-emerald-600 text-white shadow-md shadow-teal-600/20"><Icon className="h-6 w-6" /></span>
        <div><h3 className="font-bold text-slate-900 dark:text-white">{t(title)}</h3><p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t(text)}</p></div></div></StaggerItem>)}</Stagger>
    </section>
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <Reveal><SectionHeading eyebrow={t("clinics.partnerEyebrow")} title={t("about.partnersTitle")} sub={t("about.partnersSub")} /></Reveal>
      <Stagger className="flex flex-wrap justify-center gap-3">{PARTNERS.map(p => <StaggerItem key={p}><span className="card block px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{p}</span></StaggerItem>)}</Stagger>
      <Reveal><div className="mt-14 rounded-3xl bg-linear-to-r from-teal-700 to-emerald-700 px-6 py-10 text-center text-white">
        <h2 className="text-2xl font-extrabold sm:text-3xl">{t("about.ctaTitle")}</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/doctors" className="rounded-xl bg-white px-7 py-3 text-sm font-bold text-teal-700 shadow transition hover:bg-teal-50">{t("common.findSpecialist")}</Link>
          <Link href="/register" className="rounded-xl border border-white/40 px-7 py-3 text-sm font-bold transition hover:bg-white/10">{t("about.joinDoctor")}</Link>
        </div>
      </div></Reveal>
    </section>
  </PageEnter>;
}
