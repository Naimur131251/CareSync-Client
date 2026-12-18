"use client";
// Designed monogram avatar for doctors. Seed/demo doctors have no real
// photo, so instead of mismatched stock faces we show elegant initials on
// a department-coloured gradient. A real uploaded photo (ImgBB/Google)
// is always shown as-is; old placeholder face URLs are treated as "no photo".
const DEPT_GRADIENTS: Record<string, string> = {
  cardiology: "from-rose-500 via-red-500 to-orange-500",
  neurology: "from-violet-600 via-purple-600 to-indigo-600",
  pediatrics: "from-amber-400 via-orange-500 to-rose-500",
  dermatology: "from-pink-500 via-rose-500 to-fuchsia-600",
  orthopedics: "from-sky-500 via-blue-600 to-indigo-600",
  "general medicine": "from-teal-500 via-emerald-600 to-green-600",
  ophthalmology: "from-cyan-500 via-sky-600 to-blue-600",
  dentistry: "from-emerald-400 via-teal-500 to-cyan-600",
  gastroenterology: "from-lime-500 via-green-600 to-emerald-700",
  gynecology: "from-fuchsia-500 via-pink-600 to-rose-600",
};
const FALLBACKS = [
  "from-teal-500 via-emerald-600 to-green-600",
  "from-sky-500 via-blue-600 to-indigo-600",
  "from-violet-600 via-purple-600 to-indigo-600",
  "from-amber-400 via-orange-500 to-rose-500",
];
export function deptGradient(department?: string, name?: string) {
  const key = (department || "").trim().toLowerCase();
  if (DEPT_GRADIENTS[key]) return DEPT_GRADIENTS[key];
  const seed = (name || department || "D").split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return FALLBACKS[seed % FALLBACKS.length];
}
export function initialsOf(name?: string) {
  const parts = (name || "Doctor").replace(/^(prof\.?\s*)?(dr\.?|engr\.?|md\.?)\s+/i, "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "D";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
export function realPhoto(image?: string) {
  if (!image) return "";
  // Placeholder stock faces from the old seed never matched the doctor.
  if (/pravatar\.cc|picsum\.photos/i.test(image)) return "";
  return image;
}
export default function DoctorAvatar({ name, department, image, className = "h-24 w-24 text-3xl", rounded = "rounded-full" }: {
  name?: string; department?: string; image?: string; className?: string; rounded?: string;
}) {
  const photo = realPhoto(image);
  if (photo) return <img src={photo} alt={name || "Doctor"} className={`${className} ${rounded} object-cover object-top`} />;
  return (
    <div aria-label={name} role="img" className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-linear-to-br font-extrabold tracking-wide text-white ${deptGradient(department, name)} ${className} ${rounded}`}>
      <span aria-hidden className="absolute -right-3 -top-3 h-10 w-10 rounded-full bg-white/20" />
      <span aria-hidden className="absolute -bottom-4 -left-4 h-12 w-12 rounded-full bg-black/10" />
      <span aria-hidden className="absolute bottom-2 right-3 h-2 w-2 rounded-full bg-white/40" />
      <span className="relative drop-shadow-sm">{initialsOf(name)}</span>
    </div>
  );
}
