"use client";
import Link from "next/link";
import { Facebook, HeartPulse, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
function XLogo() { return <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-label="X"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>; }
export default function Footer() {
  const social = "flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-teal-500 hover:text-white";
  return <footer className="mt-20 bg-[#0a1628] text-slate-300">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
      <div>
        <div className="flex items-center gap-2.5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white"><HeartPulse className="h-6 w-6" /></span><span className="text-xl font-extrabold text-white">Care<span className="text-teal-400">Sync</span></span></div>
        <p className="mt-4 text-sm leading-relaxed text-slate-400">Bangladesh&apos;s trusted platform to find verified specialists, book real appointment slots and pay securely — from Dhaka to Chattogram, Khulna to Sylhet.</p>
        <div className="mt-5 flex gap-2.5">
          <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className={social}><Facebook className="h-4 w-4" /></a>
          <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className={social}><XLogo /></a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className={social}><Instagram className="h-4 w-4" /></a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className={social}><Linkedin className="h-4 w-4" /></a>
        </div>
      </div>
      <div><h4 className="mb-4 font-bold text-white">Quick Links</h4><ul className="space-y-2.5 text-sm">
        {[["/", "Home"], ["/doctors", "Find Specialists"], ["/clinics", "Clinics & Departments"], ["/how-it-works", "How It Works"], ["/ai-assistant", "AI Health Assistant"], ["/about", "About Us"], ["/contact", "Contact"]].map(([h, l]) => <li key={h}><Link href={h} className="transition hover:text-teal-400">{l}</Link></li>)}
      </ul></div>
      <div><h4 className="mb-4 font-bold text-white">For Patients & Doctors</h4><ul className="space-y-2.5 text-sm">
        <li><Link href="/register" className="hover:text-teal-400">Create patient account</Link></li>
        <li><Link href="/register" className="hover:text-teal-400">Join as a doctor</Link></li>
        <li><Link href="/login" className="hover:text-teal-400">Doctor / admin login</Link></li>
        <li><Link href="/how-it-works" className="hover:text-teal-400">Payments & refunds</Link></li>
        <li><Link href="/contact" className="hover:text-teal-400">Support & feedback</Link></li>
      </ul></div>
      <div><h4 className="mb-4 font-bold text-white">Reach Us</h4><ul className="space-y-3 text-sm text-slate-400">
        <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /> House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh</li>
        <li className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /> Hotline: 16263 · Emergency: 999</li>
        <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /> support@caresync.com.bd</li>
      </ul></div>
    </div>
    <div className="border-t border-white/10"><div className="mx-auto max-w-7xl space-y-2 px-4 py-6 text-center text-xs leading-relaxed text-slate-500 sm:px-6">
      <p><strong className="text-slate-400">Health disclaimer:</strong> CareSync helps you connect with registered medical professionals. Content on this site, including the AI Health Assistant, is for general information only and is not a substitute for professional medical advice, diagnosis or treatment. In an emergency, call 999 or go to your nearest hospital immediately.</p>
      <p>© {new Date().getFullYear()} CareSync. All rights reserved. Made with care in Bangladesh.</p>
    </div></div>
  </footer>;
}
