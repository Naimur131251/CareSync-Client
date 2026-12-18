"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Check, HeartPulse, Stethoscope, User, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import GoogleButton from "@/src/components/GoogleButton";
import { PageEnter, Reveal } from "@/src/components/Animate";
import { useAuth } from "@/src/lib/auth";
import { useLang } from "@/src/lib/i18n";
import { dashboardPath } from "@/src/lib/types";
export default function RegisterPage() {
  const { user, loading, register } = useAuth(); const router = useRouter(); const { t } = useLang();
  useEffect(() => { if (!loading && user) router.replace(dashboardPath(user.role)); }, [user, loading, router]);
  const [role, setRole] = useState<"patient" | "operator">("patient");
  const [form, setForm] = useState({ name: "", email: "", password: "", image: "", department: "Cardiology", fee: "", clinic: "", city: "Dhaka", bmdc: "", qualifications: "" });
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const checks = [
    { ok: form.password.length >= 6, label: "auth.check1" },
    { ok: /[A-Z]/.test(form.password), label: "auth.check2" },
    { ok: /[a-z]/.test(form.password), label: "auth.check3" },
    { ok: /[^A-Za-z0-9]/.test(form.password), label: "auth.check4" },
  ];
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (checks.some(c => !c.ok)) { toast.error(t("auth.strongerPassword")); return; }
    if (role === "operator" && (!form.department || !form.fee || !form.clinic || !form.city || !form.bmdc)) { toast.error(t("auth.doctorFieldsRequired")); return; }
    setBusy(true);
    try {
      const payload: Record<string, unknown> = { name: form.name.trim(), email: form.email.trim(), password: form.password, role, image: form.image.trim() || undefined };
      if (role === "operator") Object.assign(payload, { department: form.department, fee: Number(form.fee), clinic: form.clinic.trim(), city: form.city, bmdc: form.bmdc.trim(), qualifications: form.qualifications.trim() });
      const u = await register(payload);
      if (role === "operator") toast.success(t("auth.doctorCreated"), { duration: 7000 });
      else toast.success(t("auth.welcomeName").replace("{name}", u?.name || form.name));
      router.push(dashboardPath(role));
    } catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  };
  return <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
    <PageEnter className="text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-600/25"><HeartPulse className="h-8 w-8" /></span>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">{t("auth.createTitle")}</h1>
      <p className="mt-1.5 text-slate-600 dark:text-slate-400">{t("auth.registerSub")}</p>
    </PageEnter>
    <Reveal delay={0.05}><form onSubmit={submit} className="card mt-8 p-6 sm:p-8">
      <p className="label">{t("auth.registeringAs")}</p>
      <div className="grid grid-cols-2 gap-3">
        {([["patient", User, "auth.patientTitle", "auth.patientSub"], ["operator", Stethoscope, "auth.doctorTitle", "auth.doctorSub"]] as const).map(([r, Icon, title, sub]) =>
          <button type="button" key={r} onClick={() => setRole(r)} className={`rounded-2xl border-2 p-4 text-left transition ${role === r ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20" : "border-slate-200 hover:border-teal-300 dark:border-slate-700"}`}>
            <Icon className={`h-6 w-6 ${role === r ? "text-teal-600" : "text-slate-400"}`} />
            <span className="mt-2 block font-bold text-slate-900 dark:text-white">{t(title)}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t(sub)}</span>
          </button>)}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="name">{t("common.fullName")}</label><input id="name" required value={form.name} onChange={e => set("name", e.target.value)} placeholder={role === "operator" ? t("auth.namePlaceholderDoctor") : t("auth.namePlaceholderPatient")} className="input" /></div>
        <div><label className="label" htmlFor="email">{t("common.email")}</label><input id="email" type="email" required value={form.email} onChange={e => set("email", e.target.value)} placeholder={t("common.emailPlaceholder")} className="input" /></div>
      </div>
      <div className="mt-4"><label className="label" htmlFor="password">{t("common.password")}</label>
        <input id="password" type="password" required value={form.password} onChange={e => set("password", e.target.value)} placeholder={t("auth.passwordChoose")} className="input" autoComplete="new-password" />
        <ul className="mt-2.5 space-y-1">{checks.map(c =>
          <li key={c.label} className={`flex items-center gap-1.5 text-xs font-medium ${c.ok ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"}`}>{c.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}{t(c.label)}</li>)}</ul>
      </div>
      <div className="mt-4"><label className="label" htmlFor="image">{t("auth.photoUrl")} <span className="font-normal text-slate-400">{t("auth.optional")}</span></label>
        <input id="image" value={form.image} onChange={e => set("image", e.target.value)} placeholder={t("auth.photoPlaceholder")} className="input" /></div>
      {role === "operator" && <div className="mt-6 rounded-2xl border border-teal-100 bg-teal-50/60 p-5 dark:border-teal-900/40 dark:bg-teal-900/10">
        <h2 className="font-bold text-slate-900 dark:text-white">{t("auth.doctorDetails")}</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t("auth.doctorDetailsSub")}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="department">{t("common.department")}</label>
            <select id="department" value={form.department} onChange={e => set("department", e.target.value)} className="input">
              {["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Gynecology", "Dermatology", "ENT", "Ophthalmology", "General Medicine", "Gastroenterology", "Psychiatry", "Dentistry"].map(d => <option key={d}>{d}</option>)}
            </select></div>
          <div><label className="label" htmlFor="fee">{t("common.feeBdt")}</label><input id="fee" type="number" min="0" value={form.fee} onChange={e => set("fee", e.target.value)} placeholder={t("auth.feePlaceholder")} className="input" /></div>
          <div><label className="label" htmlFor="clinic">{t("common.clinicHospital")}</label><input id="clinic" value={form.clinic} onChange={e => set("clinic", e.target.value)} placeholder={t("auth.clinicPlaceholder")} className="input" /></div>
          <div><label className="label" htmlFor="city">{t("common.city")}</label>
            <select id="city" value={form.city} onChange={e => set("city", e.target.value)} className="input">
              {["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Cumilla", "Narayanganj", "Gazipur"].map(c => <option key={c}>{c}</option>)}
            </select></div>
          <div><label className="label" htmlFor="bmdc">{t("common.bmdcNo")}</label><input id="bmdc" value={form.bmdc} onChange={e => set("bmdc", e.target.value)} placeholder={t("auth.bmdcPlaceholder")} className="input" /></div>
          <div><label className="label" htmlFor="qualifications">{t("common.qualifications")}</label><input id="qualifications" value={form.qualifications} onChange={e => set("qualifications", e.target.value)} placeholder={t("auth.qualPlaceholder")} className="input" /></div>
        </div>
      </div>}
      <button disabled={busy} className="btn-primary mt-6 w-full py-3!"><UserPlus className="h-5 w-5" /> {busy ? t("auth.creating") : t("auth.createBtn")}</button>
      <div className="my-5 flex items-center gap-3 text-xs font-medium text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />{t("common.or")}<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
      <GoogleButton />
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">{t("auth.alreadyAccount")}<Link href="/login" className="font-bold text-teal-600 hover:underline dark:text-teal-400">{t("nav.login")}</Link></p>
    </form></Reveal>
  </div>;
}
