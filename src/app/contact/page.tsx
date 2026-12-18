"use client";
import { FormEvent, useState } from "react";
import { Clock, Mail, MapPin, Phone, Send, Siren } from "lucide-react";
import { toast } from "sonner";
import { PageEnter, Reveal, Stagger, StaggerItem } from "@/src/components/Animate";
import { apiPost } from "@/src/lib/api";
import { useLang } from "@/src/lib/i18n";
export default function ContactPage() {
  const { t } = useLang();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) { toast.error(t("contact.fillAll")); return; }
    setSending(true);
    try { const d = await apiPost("/api/contact", form); toast.success(d.message || t("contact.sentFallback")); setForm({ name: "", email: "", subject: "", message: "" }); }
    catch (err: any) { toast.error(err.message); } finally { setSending(false); }
  };
  return <PageEnter className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{t("contact.title")}</h1>
    <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">{t("contact.sub")}</p>
    <div className="mt-8 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-900/20 dark:text-rose-200">
      <Siren className="mt-0.5 h-5 w-5 shrink-0" />
      <p><strong>{t("contact.emergencyTitle")}</strong>{t("contact.emergencyText1")}<strong>999</strong>{t("contact.emergencyText2")}<strong>16263</strong>{t("contact.emergencyText3")}</p>
    </div>
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-5">
      <Stagger className="space-y-5 lg:col-span-2">
        {[[Phone, "contact.hotlinesTitle", "contact.hotlinesText"],
          [Mail, "contact.emailTitle", "contact.emailText"],
          [MapPin, "contact.officeTitle", "contact.officeText"],
          [Clock, "contact.hoursTitle", "contact.hoursText"]].map(([Icon, title, text]: any) =>
          <StaggerItem key={title}><div className="card flex gap-4 p-5"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Icon className="h-5 w-5" /></span>
          <div><h3 className="font-bold text-slate-900 dark:text-white">{t(title)}</h3><p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-400">{t(text)}</p></div></div></StaggerItem>)}
        <StaggerItem><div className="card overflow-hidden">
          <iframe title={t("contact.mapTitle")} src="https://www.google.com/maps?q=Dhanmondi,+Dhaka,+Bangladesh&output=embed" className="h-64 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div></StaggerItem>
      </Stagger>
      <Reveal className="lg:col-span-3"><form onSubmit={submit} className="card p-6 sm:p-8">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t("contact.formTitle")}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("contact.formSub")}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">{t("contact.nameLabel")}</label><input id="name" value={form.name} onChange={e => set("name", e.target.value)} placeholder={t("contact.namePlaceholder")} className="input" /></div>
          <div><label className="label" htmlFor="email">{t("common.email")}</label><input id="email" type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder={t("common.emailPlaceholder")} className="input" /></div>
        </div>
        <div className="mt-4"><label className="label" htmlFor="subject">{t("contact.subjectLabel")}</label>
          <select id="subject" value={form.subject} onChange={e => set("subject", e.target.value)} className="input">
            <option value="">{t("contact.subjectChoose")}</option><option value="Appointment help">{t("contact.subjectAppointment")}</option><option value="Payment or refund">{t("contact.subjectPayment")}</option><option value="Doctor verification">{t("contact.subjectVerification")}</option><option value="Join as a doctor / clinic partner">{t("contact.subjectJoin")}</option><option value="Technical problem">{t("contact.subjectTechnical")}</option><option value="Feedback">{t("contact.subjectFeedback")}</option><option value="Other">{t("contact.subjectOther")}</option>
          </select></div>
        <div className="mt-4"><label className="label" htmlFor="message">{t("contact.messageLabel")}</label>
          <textarea id="message" value={form.message} onChange={e => set("message", e.target.value)} rows={6} placeholder={t("contact.messagePlaceholder")} className="input resize-none" /></div>
        <button disabled={sending} className="btn-primary mt-6 w-full py-3! sm:w-auto px-8!"><Send className="h-4 w-4" /> {sending ? t("contact.sending") : t("contact.sendMessage")}</button>
      </form></Reveal>
    </div>
  </PageEnter>;
}
