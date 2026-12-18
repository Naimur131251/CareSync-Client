"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Check, HeartPulse, Stethoscope, User, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import GoogleButton from "@/src/components/GoogleButton";
import { useAuth } from "@/src/lib/auth";
import { dashboardPath } from "@/src/lib/types";
export default function RegisterPage() {
  const { user, loading, register } = useAuth(); const router = useRouter();
  useEffect(() => { if (!loading && user) router.replace(dashboardPath(user.role)); }, [user, loading, router]);
  const [role, setRole] = useState<"patient" | "operator">("patient");
  const [form, setForm] = useState({ name: "", email: "", password: "", image: "", department: "Cardiology", fee: "", clinic: "", city: "Dhaka", bmdc: "", qualifications: "" });
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const checks = [
    { ok: form.password.length >= 6, label: "At least 6 characters" },
    { ok: /[A-Z]/.test(form.password), label: "One uppercase letter (A–Z)" },
    { ok: /[a-z]/.test(form.password), label: "One lowercase letter (a–z)" },
    { ok: /[^A-Za-z0-9]/.test(form.password), label: "One special character (e.g. @, #, !)" },
  ];
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (checks.some(c => !c.ok)) { toast.error("Please choose a stronger password — see the hints below the password field."); return; }
    if (role === "operator" && (!form.department || !form.fee || !form.clinic || !form.city || !form.bmdc)) { toast.error("Doctors must fill department, fee, clinic, city and BMDC registration number."); return; }
    setBusy(true);
    try {
      const payload: Record<string, unknown> = { name: form.name.trim(), email: form.email.trim(), password: form.password, role, image: form.image.trim() || undefined };
      if (role === "operator") Object.assign(payload, { department: form.department, fee: Number(form.fee), clinic: form.clinic.trim(), city: form.city, bmdc: form.bmdc.trim(), qualifications: form.qualifications.trim() });
      const u = await register(payload);
      if (role === "operator") toast.success("Account created! Your doctor profile is pending admin approval — an admin will verify your BMDC registration before patients can book you.", { duration: 7000 });
      else toast.success(`Welcome to CareSync, ${u?.name || form.name}!`);
      router.push(dashboardPath(role));
    } catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  };
  return <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
    <div className="text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-600/25"><HeartPulse className="h-8 w-8" /></span>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">Create your account</h1>
      <p className="mt-1.5 text-slate-600 dark:text-slate-400">Patients book in minutes. Doctors reach patients across Bangladesh.</p>
    </div>
    <form onSubmit={submit} className="card mt-8 p-6 sm:p-8">
      <p className="label">I am registering as</p>
      <div className="grid grid-cols-2 gap-3">
        {([["patient", User, "Patient", "Book appointments"], ["operator", Stethoscope, "Doctor / Operator", "Publish slots, see patients"]] as const).map(([r, Icon, title, sub]) =>
          <button type="button" key={r} onClick={() => setRole(r)} className={`rounded-2xl border-2 p-4 text-left transition ${role === r ? "border-teal-500 bg-teal-50 dark:bg-teal-900/20" : "border-slate-200 hover:border-teal-300 dark:border-slate-700"}`}>
            <Icon className={`h-6 w-6 ${role === r ? "text-teal-600" : "text-slate-400"}`} />
            <span className="mt-2 block font-bold text-slate-900 dark:text-white">{title}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{sub}</span>
          </button>)}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="name">Full name</label><input id="name" required value={form.name} onChange={e => set("name", e.target.value)} placeholder={role === "operator" ? "Dr. Your Name" : "Your full name"} className="input" /></div>
        <div><label className="label" htmlFor="email">Email address</label><input id="email" type="email" required value={form.email} onChange={e => set("email", e.target.value)} placeholder="you@example.com" className="input" /></div>
      </div>
      <div className="mt-4"><label className="label" htmlFor="password">Password</label>
        <input id="password" type="password" required value={form.password} onChange={e => set("password", e.target.value)} placeholder="Choose a strong password" className="input" autoComplete="new-password" />
        <ul className="mt-2.5 space-y-1">{checks.map(c =>
          <li key={c.label} className={`flex items-center gap-1.5 text-xs font-medium ${c.ok ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"}`}>{c.ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}{c.label}</li>)}</ul>
      </div>
      <div className="mt-4"><label className="label" htmlFor="image">Profile photo URL <span className="font-normal text-slate-400">(optional)</span></label>
        <input id="image" value={form.image} onChange={e => set("image", e.target.value)} placeholder="https://… your photo link" className="input" /></div>
      {role === "operator" && <div className="mt-6 rounded-2xl border border-teal-100 bg-teal-50/60 p-5 dark:border-teal-900/40 dark:bg-teal-900/10">
        <h2 className="font-bold text-slate-900 dark:text-white">Doctor profile details</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">An admin verifies your BMDC registration before your profile becomes bookable by patients.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="department">Department</label>
            <select id="department" value={form.department} onChange={e => set("department", e.target.value)} className="input">
              {["Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Gynecology", "Dermatology", "ENT", "Ophthalmology", "General Medicine", "Gastroenterology", "Psychiatry", "Dentistry"].map(d => <option key={d}>{d}</option>)}
            </select></div>
          <div><label className="label" htmlFor="fee">Consultation fee (BDT)</label><input id="fee" type="number" min="0" value={form.fee} onChange={e => set("fee", e.target.value)} placeholder="e.g. 1000" className="input" /></div>
          <div><label className="label" htmlFor="clinic">Clinic / hospital</label><input id="clinic" value={form.clinic} onChange={e => set("clinic", e.target.value)} placeholder="e.g. Square Hospital" className="input" /></div>
          <div><label className="label" htmlFor="city">City</label>
            <select id="city" value={form.city} onChange={e => set("city", e.target.value)} className="input">
              {["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Cumilla", "Narayanganj", "Gazipur"].map(c => <option key={c}>{c}</option>)}
            </select></div>
          <div><label className="label" htmlFor="bmdc">BMDC registration no.</label><input id="bmdc" value={form.bmdc} onChange={e => set("bmdc", e.target.value)} placeholder="e.g. A-12345" className="input" /></div>
          <div><label className="label" htmlFor="qualifications">Qualifications</label><input id="qualifications" value={form.qualifications} onChange={e => set("qualifications", e.target.value)} placeholder="e.g. MBBS, MD (Cardiology)" className="input" /></div>
        </div>
      </div>}
      <button disabled={busy} className="btn-primary mt-6 w-full py-3!"><UserPlus className="h-5 w-5" /> {busy ? "Creating account…" : "Create Account"}</button>
      <div className="my-5 flex items-center gap-3 text-xs font-medium text-slate-400"><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />OR<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /></div>
      <GoogleButton />
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">Already have an account? <Link href="/login" className="font-bold text-teal-600 hover:underline dark:text-teal-400">Login</Link></p>
    </form>
  </div>;
}
