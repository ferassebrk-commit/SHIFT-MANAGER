import { createFileRoute } from "@tanstack/react-router";
import { Users, Plane, Stethoscope, CalendarCheck } from "lucide-react";
import { PageHeader } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { DEPARTMENTS, SHIFT_CLASS, SHIFT_CODES, SHIFT_INFO, mondayOf, toISO, weekDays } from "@/lib/data";
import { pageHead } from "@/lib/meta";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tableau-de-bord")({
  head: () => pageHead("Tableau de bord", "Vue d'ensemble du personnel, des congés et des absences."),
  component: Dashboard,
});

function Dashboard() {
  const { employees, leaves, absences, shifts } = useStore();
  const active = employees.filter((e) => e.isActive);
  const today = toISO(new Date());
  const days = weekDays(mondayOf(new Date()));
  const counts = SHIFT_CODES.map((c) => ({ c, n: active.reduce((s, e) => s + days.filter((d) => shifts[`${e.id}|${d}`] === c).length, 0) }));
  const total = counts.reduce((s, x) => s + x.n, 0) || 1;
  const todayWorking = active.filter((e) => ["M", "S", "C"].includes(shifts[`${e.id}|${today}`] ?? "")).length;
  const stats = [
    { label: "Employés actifs", value: active.length, icon: Users },
    { label: "En service aujourd'hui", value: todayWorking, icon: CalendarCheck },
    { label: "Congés en attente", value: leaves.filter((l) => l.status === "Pending").length, icon: Plane },
    { label: "Absences en cours", value: absences.filter((a) => a.startDate <= today && (!a.endDate || a.endDate >= today)).length, icon: Stethoscope },
  ];
  return (
    <>
      <PageHeader title="Tableau de bord" subtitle="Vue d'ensemble de la semaine en cours." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-4 shadow-soft">
            <s.icon className="size-5 text-primary" />
            <div className="mt-3 font-display text-3xl font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 shadow-soft">
          <h2 className="mb-4 font-semibold">Répartition des shifts (semaine)</h2>
          <div className="flex h-4 overflow-hidden rounded-full">
            {counts.map((x) => <div key={x.c} className={SHIFT_CLASS[x.c]} style={{ width: `${(x.n / total) * 100}%` }} />)}
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {counts.map((x) => (
              <li key={x.c} className="flex items-center gap-2">
                <span className={cn("w-10 rounded px-1.5 py-0.5 text-center text-xs font-bold", SHIFT_CLASS[x.c])}>{x.c}</span>
                <span className="flex-1">{SHIFT_INFO[x.c].label}</span><span className="font-semibold">{x.n}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-soft">
          <h2 className="mb-4 font-semibold">Effectif par département</h2>
          <ul className="space-y-3">
            {DEPARTMENTS.map((d) => {
              const n = active.filter((e) => e.department === d).length;
              return (
                <li key={d}>
                  <div className="mb-1 flex justify-between text-sm"><span>{d}</span><span className="font-semibold">{n}</span></div>
                  <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(n / (active.length || 1)) * 100}%` }} /></div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}
