import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import Navbar from "@/src/components/Navbar";
import Footer from "@/src/components/Footer";
import { AuthProvider } from "@/src/lib/auth";
import { LanguageProvider } from "@/src/lib/i18n";
export const metadata: Metadata = {
  title: "ShebaSlot — Find Verified Doctors & Book Appointments in Bangladesh",
  description: "Search verified specialists across Bangladesh, pick a real appointment slot, pay securely with SSLCommerz and get your consultation — all in one place.",
  icons: { icon: "/favicon.svg" },
};
const themeScript = `(function(){try{var t=localStorage.getItem('caresync-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
    <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      <LanguageProvider><AuthProvider>
        <Navbar />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
        <Toaster richColors position="top-center" closeButton />
      </AuthProvider></LanguageProvider>
    </body>
  </html>;
}
