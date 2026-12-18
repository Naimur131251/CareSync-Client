"use client";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { Camera, Save } from "lucide-react";
import { toast } from "sonner";
import { Avatar, Skeleton } from "@/src/components/ui";
import { apiPut } from "@/src/lib/api";
import { useAuth } from "@/src/lib/auth";
export default function ProfilePage() {
  const { user, loading, setUser } = useAuth(); const router = useRouter();
  const [form, setForm] = useState({ name: "", bio: "", phone: "", image: "" });
  const [busy, setBusy] = useState(false); const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const imgbbKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  useEffect(() => { if (!loading && !user) router.replace("/login"); }, [user, loading, router]);
  useEffect(() => { if (user) setForm({ name: user.name || "", bio: user.bio || "", phone: user.phone || "", image: user.image || "" }); }, [user]);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file || !imgbbKey) return;
    setUploading(true);
    try {
      const fd = new FormData(); fd.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbKey}`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data?.data?.url) throw new Error(data?.error?.message || "Upload failed");
      set("image", data.data.url); toast.success("Photo uploaded! Hit Save Changes to keep it.");
    } catch (err: any) { toast.error(err.message || "Photo upload failed. You can paste an image URL instead."); }
    finally { setUploading(false); }
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try { const d = await apiPut("/api/auth/profile", form); if (d.user) setUser(d.user); toast.success("Profile updated successfully."); }
    catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  };
  if (loading || !user) return <div className="mx-auto max-w-2xl px-4 py-14"><Skeleton className="h-10 w-64" /><Skeleton className="mt-6 h-96 w-full" /></div>;
  return <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
    <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Profile Settings</h1>
    <p className="mt-1.5 text-slate-600 dark:text-slate-400">Keep your details current so doctors and patients see the real you.</p>
    <form onSubmit={submit} className="card mt-8 p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar name={form.name || user.name} image={form.image || undefined} size="h-24 w-24" />
        <div>
          <p className="text-lg font-bold text-slate-900 dark:text-white">{user.name}</p>
          <p className="text-sm text-slate-500">{user.email}</p>
          <span className="mt-1.5 inline-block rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold capitalize text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">{user.role === "operator" ? "Doctor / Operator" : user.role}</span>
          {imgbbKey ? <div className="mt-3">
            <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
            <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className="btn-outline px-4! py-2!"><Camera className="h-4 w-4" /> {uploading ? "Uploading…" : "Upload photo"}</button>
          </div> : <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">Photo upload activates when NEXT_PUBLIC_IMGBB_API_KEY is set. Until then, paste an image URL below.</p>}
        </div>
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="name">Full name</label><input id="name" required value={form.name} onChange={e => set("name", e.target.value)} className="input" /></div>
        <div><label className="label" htmlFor="phone">Phone number</label><input id="phone" value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="01XXXXXXXXX" className="input" /></div>
      </div>
      <div className="mt-4"><label className="label" htmlFor="image">Profile photo URL</label><input id="image" value={form.image} onChange={e => set("image", e.target.value)} placeholder="https://… your photo link" className="input" /></div>
      <div className="mt-4"><label className="label" htmlFor="bio">Bio</label>
        <textarea id="bio" value={form.bio} onChange={e => set("bio", e.target.value)} rows={4} placeholder={user.role === "operator" ? "Tell patients about your experience, special interests and approach to care…" : "A little about yourself — health goals, conditions your doctors should know, anything helpful…"} className="input resize-none" /></div>
      <button disabled={busy} className="btn-primary mt-6 px-8! py-3!"><Save className="h-4 w-4" /> {busy ? "Saving…" : "Save Changes"}</button>
    </form>
  </div>;
}
