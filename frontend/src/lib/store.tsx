import { createContext, useContext, useState, type ReactNode } from "react";
import {
  EMPLOYEES, defaultShifts, mondayOf, addDays,
  type Absence, type Employee, type LeaveRequest, type Role, type ShiftCode,
} from "./data";

interface Store {
  role: Role;
  setRole: (r: Role) => void;
  currentEmployeeId: string;
  employees: Employee[];
  setEmployees: (fn: (e: Employee[]) => Employee[]) => void;
  shifts: Record<string, ShiftCode>;
  ensureWeek: (monday: string) => void;
  setShift: (employeeId: string, date: string, code: ShiftCode) => void;
  published: Record<string, boolean>;
  publish: (monday: string) => void;
  leaves: LeaveRequest[];
  setLeaves: (fn: (l: LeaveRequest[]) => LeaveRequest[]) => void;
  absences: Absence[];
  setAbsences: (fn: (a: Absence[]) => Absence[]) => void;
}

const Ctx = createContext<Store | null>(null);
const thisMonday = mondayOf(new Date());

export function StoreProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("Director");
  const [employees, setEmployees] = useState(EMPLOYEES);
  const [shifts, setShifts] = useState<Record<string, ShiftCode>>(() => defaultShifts(thisMonday));
  const [loadedWeeks, setLoadedWeeks] = useState<Set<string>>(() => new Set([thisMonday]));
  const [published, setPublished] = useState<Record<string, boolean>>({ [addDays(thisMonday, -7)]: true });
  const [leaves, setLeaves] = useState<LeaveRequest[]>([
    { id: "l1", employeeId: "e5", startDate: addDays(thisMonday, 14), endDate: addDays(thisMonday, 18), reason: "Vacances en famille", status: "Pending", createdAt: addDays(thisMonday, -2) },
    { id: "l2", employeeId: "e8", startDate: addDays(thisMonday, 21), endDate: addDays(thisMonday, 22), reason: "Mariage d'un proche", status: "Approved", createdAt: addDays(thisMonday, -9) },
    { id: "l3", employeeId: "e10", startDate: addDays(thisMonday, 3), endDate: addDays(thisMonday, 4), reason: "Déménagement", status: "Rejected", createdAt: addDays(thisMonday, -12) },
  ]);
  const [absences, setAbsences] = useState<Absence[]>([
    { id: "a1", employeeId: "e7", startDate: addDays(thisMonday, -3), endDate: null, type: "Maladie", period: "Journée complète", certificate: "certificat_garcia.pdf", reason: "Grippe" },
    { id: "a2", employeeId: "e9", startDate: addDays(thisMonday, -10), endDate: addDays(thisMonday, -10), type: "Normale", period: "Demi-journée", certificate: null, reason: "Rendez-vous administratif" },
  ]);

  const value: Store = {
    role, setRole, currentEmployeeId: "e5",
    employees, setEmployees: (fn) => setEmployees(fn),
    shifts,
    ensureWeek: (monday) => {
      if (loadedWeeks.has(monday)) return;
      setLoadedWeeks((s) => new Set(s).add(monday));
      setShifts((s) => ({ ...defaultShifts(monday), ...s }));
    },
    setShift: (id, date, code) => setShifts((s) => ({ ...s, [`${id}|${date}`]: code })),
    published,
    publish: (m) => setPublished((p) => ({ ...p, [m]: true })),
    leaves, setLeaves: (fn) => setLeaves(fn),
    absences, setAbsences: (fn) => setAbsences(fn),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore outside StoreProvider");
  return v;
}

export function canEditPlanning(role: Role) {
  return role === "Director" || role === "Admin";
}
