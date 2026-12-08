export type ShiftCode = "M" | "S" | "C" | "OFF" | "CP";
export type Role = "Admin" | "Director" | "Manager" | "Employee";
export type Department = "Cuisine" | "Service" | "Management";

export interface Employee {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  phone: string;
  department: Department;
  position: string;
  role: Role;
  isActive: boolean;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: "Pending" | "Approved" | "Rejected";
  createdAt: string;
}

export interface Absence {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string | null;
  type: "Normale" | "Maladie";
  period: "Journée complète" | "Demi-journée";
  certificate: string | null;
  reason: string;
}

export const DEPARTMENTS: Department[] = ["Cuisine", "Service", "Management"];
export const SHIFT_CODES: ShiftCode[] = ["M", "S", "C", "OFF", "CP"];

export const SHIFT_INFO: Record<ShiftCode, { label: string; hours: string }> = {
  M: { label: "Matin", hours: "09:00 – 17:00" },
  S: { label: "Soir", hours: "17:00 – 01:00 (+1)" },
  C: { label: "Coupure", hours: "11:00 – 15:00 · 19:00 – 00:00" },
  OFF: { label: "Repos", hours: "Journée de repos" },
  CP: { label: "Congé payé", hours: "Journée de congé" },
};

export const SHIFT_CLASS: Record<ShiftCode, string> = {
  M: "bg-shift-m text-shift-m-foreground",
  S: "bg-shift-s text-shift-s-foreground",
  C: "bg-shift-c text-shift-c-foreground",
  OFF: "bg-shift-off text-shift-off-foreground",
  CP: "bg-shift-cp text-shift-cp-foreground",
};

export const EMPLOYEES: Employee[] = [
  { id: "e1", prenom: "Claire", nom: "Martin", email: "claire.martin@resto.fr", phone: "06 12 34 56 78", department: "Management", position: "Directeur", role: "Director", isActive: true },
  { id: "e2", prenom: "Karim", nom: "Benali", email: "karim.benali@resto.fr", phone: "06 22 33 44 55", department: "Management", position: "Manager", role: "Manager", isActive: true },
  { id: "e3", prenom: "Julien", nom: "Moreau", email: "julien.moreau@resto.fr", phone: "06 98 76 54 32", department: "Cuisine", position: "Chef de cuisine", role: "Employee", isActive: true },
  { id: "e4", prenom: "Sofia", nom: "Rossi", email: "sofia.rossi@resto.fr", phone: "06 11 22 33 44", department: "Cuisine", position: "Sous-chef", role: "Employee", isActive: true },
  { id: "e5", prenom: "Thomas", nom: "Petit", email: "thomas.petit@resto.fr", phone: "06 55 66 77 88", department: "Cuisine", position: "Chef de partie", role: "Employee", isActive: true },
  { id: "e6", prenom: "Amina", nom: "Diallo", email: "amina.diallo@resto.fr", phone: "06 44 55 66 77", department: "Cuisine", position: "Commis de cuisine", role: "Employee", isActive: true },
  { id: "e7", prenom: "Lucas", nom: "Garcia", email: "lucas.garcia@resto.fr", phone: "06 33 22 11 00", department: "Cuisine", position: "Plongeur", role: "Employee", isActive: true },
  { id: "e8", prenom: "Emma", nom: "Lefèvre", email: "emma.lefevre@resto.fr", phone: "06 77 88 99 00", department: "Service", position: "Chef de rang", role: "Employee", isActive: true },
  { id: "e9", prenom: "Hugo", nom: "Bernard", email: "hugo.bernard@resto.fr", phone: "06 66 55 44 33", department: "Service", position: "Chef de rang", role: "Employee", isActive: true },
  { id: "e10", prenom: "Léa", nom: "Dubois", email: "lea.dubois@resto.fr", phone: "06 21 43 65 87", department: "Service", position: "Commis de rang", role: "Employee", isActive: true },
];

/** Monday of the week containing `d`, as YYYY-MM-DD */
export function mondayOf(d: Date): string {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - day);
  return toISO(x);
}
export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}
export function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return toISO(d);
}
export function weekDays(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short" }) {
  return new Date(iso + "T00:00:00").toLocaleDateString("fr-FR", opts);
}

const PATTERNS: ShiftCode[][] = [
  ["M", "M", "C", "C", "S", "OFF", "OFF"],
  ["OFF", "S", "S", "M", "C", "C", "OFF"],
  ["C", "C", "OFF", "OFF", "C", "S", "S"],
  ["S", "OFF", "M", "M", "S", "C", "OFF"],
  ["M", "S", "OFF", "C", "C", "OFF", "M"],
];

export function defaultShifts(monday: string): Record<string, ShiftCode> {
  const out: Record<string, ShiftCode> = {};
  const days = weekDays(monday);
  EMPLOYEES.forEach((e, i) => {
    const p = PATTERNS[i % PATTERNS.length] ?? PATTERNS[0]!;
    days.forEach((d, j) => {
      out[`${e.id}|${d}`] = p[j] ?? "OFF";
    });
  });
  return out;
}
