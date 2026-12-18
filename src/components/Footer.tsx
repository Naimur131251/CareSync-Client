"use client";
import Link from "next/link";
import { Facebook, HeartPulse, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { useLang } from "@/src/lib/i18n";
function XLogo() { return <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-label="X"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>; }
export default function Footer() {
  const { t } = useLang();
  const social = "flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 transition hover:bg-teal-500 hover:text-white";
  return <footer className="mt-20 bg-[#0a1628] text-slate-300">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
      <div>
        <div className="flex items-center gap-2.5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-teal-500 to-emerald-600 text-white"><HeartPulse className="h-6 w-6" /></span><span className="text-xl font-extrabold text-white">Sheba<span className="text-teal-400">Slot</span></span></div>
        <p className="mt-4 text-sm leading-relaxed text-slate-400">{t("footer.aboutText")}</p>
        <div className="mt-5 flex gap-2.5">
          <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className={social}><Facebook className="h-4 w-4" /></a>
          <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className={social}><XLogo /></a>
          <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className={social}><Instagram className="h-4 w-4" /></a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className={social}><Linkedin className="h-4 w-4" /></a>
        </div>
      </div>
      <div><h4 className="mb-4 font-bold text-white">{t("footer.quickLinks")}</h4><ul className="space-y-2.5 text-sm">
        {[["/", "nav.home"], ["/doctors", "nav.doctors"], ["/clinics", "nav.clinics"], ["/how-it-works", "nav.how"], ["/ai-assistant", "nav.ai"], ["/about", "footer.aboutUs"], ["/contact", "footer.contact"]].map(([h, l]) => <li key={h}><Link href={h} className="transition hover:text-teal-400">{t(l)}</Link></li>)}
      </ul></div>
      <div><h4 className="mb-4 font-bold text-white">{t("footer.forPatientsDoctors")}</h4><ul className="space-y-2.5 text-sm">
        <li><Link href="/register" className="hover:text-teal-400">{t("footer.createPatient")}</Link></li>
        <li><Link href="/register" className="hover:text-teal-400">{t("footer.joinDoctor")}</Link></li>
        <li><Link href="/login" className="hover:text-teal-400">{t("footer.doctorAdminLogin")}</Link></li>
        <li><Link href="/how-it-works" className="hover:text-teal-400">{t("footer.paymentsRefunds")}</Link></li>
        <li><Link href="/contact" className="hover:text-teal-400">{t("footer.supportFeedback")}</Link></li>
      </ul></div>
      <div><h4 className="mb-4 font-bold text-white">{t("footer.reachUs")}</h4><ul className="space-y-3 text-sm text-slate-400">
        <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /> House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh</li>
        <li className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /> {t("footer.hotlineLine")}</li>
        <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /> support@shebaslot.com.bd</li>
      </ul></div>
    </div>
    <div className="border-t border-white/10"><div className="mx-auto max-w-7xl space-y-2 px-4 py-6 text-center text-xs leading-relaxed text-slate-500 sm:px-6">
      <p><strong className="text-slate-400">{t("footer.disclaimerTitle")}</strong>{t("footer.disclaimerText")}</p>
      <p>{t("footer.copyright").replace("{year}", String(new Date().getFullYear()))}</p>
    </div></div>
  </footer>;
}
