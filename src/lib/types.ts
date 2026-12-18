export type Role = "admin" | "operator" | "patient";
export interface User { id: string; name: string; email: string; role: Role; image?: string; bio?: string; phone?: string; doctorId?: string; }
export interface Doctor { id: string; name: string; image?: string; department: string; specialty?: string; qualifications?: string; bmdc?: string; fee: number; rating?: number; reviewsCount?: number; clinic?: string; city?: string; location?: string; experience?: string | number; about?: string; verified?: boolean; status?: string; certificateUrl?: string; avgRating?: number; reviewCount?: number; }
export interface Department { id: string; name: string; icon?: string; description?: string; doctorCount?: number; }
export interface Clinic { id: string; name: string; city?: string; address?: string; phone?: string; departments?: string[]; rating?: number; image?: string; }
export interface Testimonial { id: string; name: string; location?: string; rating?: number; text: string; doctorName?: string; }
export interface Slot { id: string; doctorId?: string; doctorName?: string; clinic?: string; date: string; startTime: string; endTime: string; fee: number; mode: string; status?: string; }
export interface Review { id?: string; appointmentId?: string; patientId?: string; doctorId?: string; date?: string; patientName?: string; name?: string; rating?: number; text?: string; comment?: string; createdAt?: string; }
export interface Appointment { id: string; patientName?: string; patientEmail?: string; doctorId?: string; doctorName?: string; department?: string; clinic?: string; bmdc?: string; slotId?: string; date?: string; startTime?: string; endTime?: string; mode?: string; fee?: number; status: string; paymentStatus?: string; symptoms?: string; patientPhone?: string; prescription?: string; notes?: string; attendance?: boolean | string; transactionId?: string; createdAt?: string; myReview?: Review | null; }
export interface AppNotification { id: string; type?: string; title: string; message: string; appointmentId?: string | null; read?: boolean; createdAt?: string; }
export interface Payment { id: string; transactionId?: string; appointmentId?: string; doctorName?: string; amount?: number; status?: string; method?: string; createdAt?: string; }
export interface Ticket { id: string; name?: string; email?: string; subject?: string; message?: string; status?: string; createdAt?: string; }
export function dashboardPath(role?: string) { return role === "admin" ? "/dashboard/admin" : role === "operator" ? "/dashboard/operator" : "/dashboard/patient"; }
