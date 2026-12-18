"use client";
import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { AlertTriangle, Bot, Send, Sparkles, Star, User } from "lucide-react";
import { toast } from "sonner";
import { apiPost } from "@/src/lib/api";
import { formatBDT } from "@/src/lib/format";
import type { Doctor } from "@/src/lib/types";
interface Msg { role: "user" | "bot"; text: string; department?: string; doctors?: Doctor[]; disclaimer?: string; }
const SUGGESTIONS = [
  "I have chest pain when climbing stairs",
  "My child has fever and cough for 3 days",
  "Severe headache with blurred vision",
  "Knee pain while walking, swelling too",
  "Skin rash and itching all over my body",
  "Stomach pain and acidity after meals",
];
export default function AiAssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([{ role: "bot", text: "Hello! I'm the CareSync AI Health Assistant. Describe your symptoms in your own words and I'll suggest which specialist to see, with verified doctors you can book right away." }]);
  const [input, setInput] = useState(""); const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);
  const send = async (text: string) => {
    const message = text.trim(); if (!message || typing) return;
    setMessages(m => [...m, { role: "user", text: message }]); setInput(""); setTyping(true);
    try {
      const d = await apiPost("/api/ai/chat", { message });
      setMessages(m => [...m, { role: "bot", text: d.reply || "Here is what I suggest based on your symptoms.", department: d.department, doctors: d.doctors || [], disclaimer: d.disclaimer }]);
    } catch (e: any) {
      toast.error(e.message);
      setMessages(m => [...m, { role: "bot", text: "Sorry, I could not reach the assistant just now. Please try again in a moment — or browse specialists directly from the Find Specialists page." }]);
    } finally { setTyping(false); }
  };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); send(input); };
  return <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
    <div className="text-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3.5 py-1.5 text-xs font-bold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"><Sparkles className="h-4 w-4" /> AI Health Assistant</span>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Not sure which doctor you need?</h1>
      <p className="mx-auto mt-2 max-w-xl text-slate-600 dark:text-slate-400">Describe your symptoms. We&apos;ll point you to the right department and matching verified specialists.</p>
    </div>
    <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-200">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
      <p><strong>Safety first:</strong> this assistant gives general guidance only and does not diagnose or prescribe. If you have severe chest pain, difficulty breathing, heavy bleeding or signs of stroke, call <strong>999</strong> or go to your nearest hospital immediately.</p>
    </div>
    <div className="card mt-6 overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 bg-linear-to-r from-teal-700 to-emerald-700 px-5 py-4 text-white dark:border-slate-800">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15"><Bot className="h-6 w-6" /></span>
        <div><p className="font-bold">CareSync Assistant</p><p className="text-xs text-teal-100">{typing ? "Typing…" : "Online · replies instantly"}</p></div>
      </div>
      <div className="max-h-135 space-y-5 overflow-y-auto p-5">
        {messages.map((m, i) => <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${m.role === "user" ? "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-200" : "bg-linear-to-br from-teal-500 to-emerald-600 text-white"}`}>{m.role === "user" ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}</span>
          <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "rounded-tr-sm bg-teal-600 text-white" : "rounded-tl-sm bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"}`}>
            <p className="whitespace-pre-wrap">{m.text}</p>
            {m.department && <span className="mt-3 inline-block rounded-full bg-teal-600 px-3 py-1 text-xs font-bold text-white">Suggested department: {m.department}</span>}
            {!!m.doctors?.length && <div className="mt-3 space-y-2">{m.doctors.map(d =>
              <Link key={d.id} href={`/doctors/${d.id}`} className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm transition hover:shadow dark:bg-slate-900">
                {d.image ? <img src={d.image} alt={d.name} className="h-12 w-12 shrink-0 rounded-full object-cover object-top" /> : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-700">{d.name[0]}</span>}
                <span className="min-w-0 flex-1"><span className="block truncate font-bold text-slate-900 dark:text-white">{d.name}</span>
                <span className="block truncate text-xs text-slate-500">{d.specialty || d.department}{d.city ? ` · ${d.city}` : ""}</span>
                <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-amber-600"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{Number(d.rating || 0).toFixed(1)}<span className="ml-2 font-bold text-teal-600">{formatBDT(d.fee)}</span></span></span>
                <span className="shrink-0 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white">Book</span>
              </Link>)}</div>}
            {m.disclaimer && <p className="mt-3 border-t border-slate-200 pt-2 text-xs italic text-slate-500 dark:border-slate-700 dark:text-slate-400">{m.disclaimer}</p>}
          </div>
        </div>)}
        {typing && <div className="flex gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-teal-500 to-emerald-600 text-white"><Bot className="h-5 w-5" /></span>
          <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3.5 dark:bg-slate-800">{[0, 1, 2].map(i => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-teal-500" style={{ animationDelay: `${i * 0.15}s` }} />)}</div></div>}
        <div ref={bottomRef} />
      </div>
      <div className="border-t border-slate-100 p-4 dark:border-slate-800">
        <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto pb-1">{SUGGESTIONS.map(s => <button key={s} onClick={() => send(s)} className="shrink-0 rounded-full border border-teal-200 px-3.5 py-1.5 text-xs font-medium text-teal-700 transition hover:bg-teal-50 dark:border-teal-800 dark:text-teal-300 dark:hover:bg-teal-900/30">{s}</button>)}</div>
        <form onSubmit={onSubmit} className="flex gap-2">
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="Describe your symptoms… e.g. fever, headache and body pain since yesterday" className="input flex-1 py-3!" />
          <button disabled={typing || !input.trim()} className="btn-primary px-5!"><Send className="h-5 w-5" /><span className="hidden sm:inline">Ask</span></button>
        </form>
      </div>
    </div>
  </div>;
}
