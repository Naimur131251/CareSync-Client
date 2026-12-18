"use client";
import Link from "next/link";
import { useState } from "react";
import { CalendarCheck, ChevronDown, CreditCard, FileText, Search, ShieldCheck, Sparkles, Stethoscope, UserPlus, Video } from "lucide-react";
import { SectionHeading } from "@/src/components/ui";
import { PageEnter, Reveal, Stagger, StaggerItem } from "@/src/components/Animate";
import { useLang } from "@/src/lib/i18n";
const PATIENT = [
  [UserPlus, "how.p1Title", "how.p1Text"],
  [Search, "how.p2Title", "how.p2Text"],
  [CalendarCheck, "how.p3Title", "how.p3Text"],
  [CreditCard, "how.p4Title", "how.p4Text"],
  [Video, "how.p5Title", "how.p5Text"],
];
const DOCTOR = [
  [UserPlus, "how.d1Title", "how.d1Text"],
  [ShieldCheck, "how.d2Title", "how.d2Text"],
  [CalendarCheck, "how.d3Title", "how.d3Text"],
  [Stethoscope, "how.d4Title", "how.d4Text"],
  [FileText, "how.d5Title", "how.d5Text"],
];
const FAQS = [
  ["how.faq1Q", "how.faq1A"],
  ["how.faq2Q", "how.faq2A"],
  ["how.faq3Q", "how.faq3A"],
  ["how.faq4Q", "how.faq4A"],
  ["how.faq5Q", "how.faq5A"],
  ["how.faq6Q", "how.faq6A"],
  ["how.faq7Q", "how.faq7A"],
];
function Steps({ items }: { items: any[] }) {
  const { t } = useLang();
  return <Stagger className="space-y-4">{items.map(([Icon, title, text], i) =>
    <StaggerItem key={title}><div className="card flex gap-4 p-5 sm:p-6">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-teal-500 to-emerald-600 font-bold text-white shadow-md shadow-teal-600/20"><Icon className="h-6 w-6" /></span>
      <div><h3 className="font-bold text-slate-900 dark:text-white"><span className="mr-1.5 text-teal-600 dark:text-teal-400">{i + 1}.</span>{t(title)}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t(text)}</p></div>
    </div></StaggerItem>)}</Stagger>;
}
export default function HowItWorksPage() {
  const { t } = useLang();
  const [tab, setTab] = useState<"patient" | "doctor">("patient");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  return <PageEnter className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <div className="text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">{t("nav.how")}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{t("how.title")}</h1>
      <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-400">{t("how.sub")}</p>
    </div>
    <div className="mx-auto mt-8 flex w-fit rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
      {(["patient", "doctor"] as const).map(kind => <button key={kind} onClick={() => setTab(kind)} className={`rounded-xl px-6 py-2.5 text-sm font-semibold capitalize transition ${tab === kind ? "bg-linear-to-r from-teal-600 to-emerald-600 text-white shadow" : "text-slate-600 hover:text-teal-600 dark:text-slate-300"}`}>{kind === "patient" ? t("how.forPatients") : t("how.forDoctors")}</button>)}
    </div>
    <div key={tab} className="mt-8"><Steps items={tab === "patient" ? PATIENT : DOCTOR} /></div>

    <Stagger className="mt-12 grid gap-6 md:grid-cols-2">
      <StaggerItem className="h-full"><div className="card h-full p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><CreditCard className="h-6 w-6" /></span>
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">{t("how.paymentsTitle")}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <li>{t("how.pay1a")}<strong>SSLCommerz</strong>{t("how.pay1b")}</li>
          <li>{t("how.pay2")}</li>
          <li>{t("how.pay3")}</li>
          <li>{t("how.pay4a")}<strong>PDF invoice</strong>{t("how.pay4b")}</li>
        </ul>
      </div></StaggerItem>
      <StaggerItem className="h-full"><div className="card h-full p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Sparkles className="h-6 w-6" /></span>
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">{t("nav.ai")}</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t("how.aiText")}</p>
        <Link href="/ai-assistant" className="btn-primary mt-5">{t("how.tryAi")}</Link>
      </div></StaggerItem>
    </Stagger>

    <section className="mt-16">
      <Reveal><SectionHeading eyebrow={t("how.faqEyebrow")} title={t("how.faqTitle")} /></Reveal>
      <Stagger className="space-y-3">{FAQS.map(([q, a], i) =>
        <StaggerItem key={q}><div className="card overflow-hidden">
          <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-slate-900 dark:text-white">{t(q)}<ChevronDown className={`h-5 w-5 shrink-0 text-teal-600 transition-transform ${openFaq === i ? "rotate-180" : ""}`} /></button>
          {openFaq === i && <p className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t(a)}</p>}
        </div></StaggerItem>)}</Stagger>
    </section>
    <Reveal><div className="mt-14 rounded-3xl bg-linear-to-r from-teal-700 to-emerald-700 px-6 py-10 text-center text-white">
      <h2 className="text-2xl font-extrabold sm:text-3xl">{t("how.ctaTitle")}</h2>
      <p className="mx-auto mt-2 max-w-lg text-teal-50">{t("how.ctaSub")}</p>
      <Link href="/doctors" className="mt-6 inline-block rounded-xl bg-white px-7 py-3 text-sm font-bold text-teal-700 shadow transition hover:bg-teal-50">{t("common.findSpecialist")}</Link>
    </div></Reveal>
  </PageEnter>;
}
