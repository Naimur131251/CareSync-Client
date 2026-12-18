"use client";
import { FormEvent, useState } from "react";
import { Clock, Mail, MapPin, Phone, Send, Siren } from "lucide-react";
import { toast } from "sonner";
import { apiPost } from "@/src/lib/api";
export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) { toast.error("Please fill in every field so we can help you properly."); return; }
    setSending(true);
    try { const d = await apiPost("/api/contact", form); toast.success(d.message || "Message received! Our support team will reply within one working day."); setForm({ name: "", email: "", subject: "", message: "" }); }
    catch (err: any) { toast.error(err.message); } finally { setSending(false); }
  };
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Contact Us</h1>
    <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">Questions about a booking, a payment or joining as a doctor? Send us a message — a real human from our Dhaka support team will reply.</p>
    <div className="mt-8 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-900/20 dark:text-rose-200">
      <Siren className="mt-0.5 h-5 w-5 shrink-0" />
      <p><strong>Medical emergency?</strong> Do not wait for a reply here. Call the national emergency number <strong>999</strong> or the government health helpline <strong>16263</strong>, or go to your nearest hospital emergency department immediately.</p>
    </div>
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-5">
      <div className="space-y-5 lg:col-span-2">
        {[[Phone, "Hotlines", "CareSync support: 16263\nNational emergency: 999\nAmbulance (Dhaka): 10663"],
          [Mail, "Email us", "support@caresync.com.bd\ndoctors@caresync.com.bd (for physicians)"],
          [MapPin, "Head office", "House 12, Road 5, Dhanmondi\nDhaka 1205, Bangladesh"],
          [Clock, "Support hours", "Saturday – Thursday, 8 AM – 10 PM\nFriday, 3 PM – 10 PM (BST)"]].map(([Icon, title, text]: any) =>
          <div key={title} className="card flex gap-4 p-5"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"><Icon className="h-5 w-5" /></span>
          <div><h3 className="font-bold text-slate-900 dark:text-white">{title}</h3><p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p></div></div>)}
        <div className="card overflow-hidden">
          <iframe title="CareSync head office map — Dhanmondi, Dhaka" src="https://www.google.com/maps?q=Dhanmondi,+Dhaka,+Bangladesh&output=embed" className="h-64 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
      <form onSubmit={submit} className="card p-6 sm:p-8 lg:col-span-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Send us a message</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">We usually reply within one working day.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="name">Your name</label><input id="name" value={form.name} onChange={e => set("name", e.target.value)} placeholder="e.g. Rahim Uddin" className="input" /></div>
          <div><label className="label" htmlFor="email">Email address</label><input id="email" type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="you@example.com" className="input" /></div>
        </div>
        <div className="mt-4"><label className="label" htmlFor="subject">Subject</label>
          <select id="subject" value={form.subject} onChange={e => set("subject", e.target.value)} className="input">
            <option value="">Choose a topic…</option><option>Appointment help</option><option>Payment or refund</option><option>Doctor verification</option><option>Join as a doctor / clinic partner</option><option>Technical problem</option><option>Feedback</option><option>Other</option>
          </select></div>
        <div className="mt-4"><label className="label" htmlFor="message">Message</label>
          <textarea id="message" value={form.message} onChange={e => set("message", e.target.value)} rows={6} placeholder="Tell us what happened — include your appointment date or transaction ID if you have one…" className="input resize-none" /></div>
        <button disabled={sending} className="btn-primary mt-6 w-full py-3! sm:w-auto px-8!"><Send className="h-4 w-4" /> {sending ? "Sending…" : "Send Message"}</button>
      </form>
    </div>
  </div>;
}
