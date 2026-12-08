import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { canEditPlanning, useStore } from "@/lib/store";
import {
  DEPARTMENTS, SHIFT_CLASS, SHIFT_CODES, SHIFT_INFO, addDays, fmtDate, mondayOf, weekDays,
  type Employee, type ShiftCode,
} from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Planning hebdomadaire — Shift Manager" },
      { name: "description", content: "Planning de la semaine du personnel du restaurant, par département." },
      { property: "og:title", content: "Planning hebdomadaire — Shift Manager" },
      { property: "og:description", content: "Planning de la semaine du personnel du restaurant, par département." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlanningPage,
});

const DAY_NAMES = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function PlanningPage() {
  const store = useStore();
  const { role, employees, shifts, ensureWeek, setShift, published, publish, currentEmployeeId } = store;
  const [monday, setMonday] = useState(() => mondayOf(new Date()));
  const [dept, setDept] = useState<string>("all");
  const [editing, setEditing] = useState<{ emp: Employee; date: string } | null>(null);
  const editable = canEditPlanning(role);
  const isPublished = !!published[monday];

  useEffect(() => ensureWeek(monday), [monday]); // eslint-disable-line react-hooks/exhaustive-deps

  const days = weekDays(monday);
  const visible = useMemo(
    () => employees.filter((e) => e.isActive && (role !== "Employee" || e.id === currentEmployeeId) && (dept === "all" || e.department === dept)),
    [employees, role, dept, currentEmployeeId],
  );
  const groups = DEPARTMENTS.map((d) => ({ dept: d, list: visible.filter((e) => e.department === d) })).filter((g) => g.list.length);
  const code = (e: Employee, d: string): ShiftCode => shifts[`${e.id}|${d}`] ?? "OFF";

  return (
    <>
      <PageHeader
        title={role === "Employee" ? "Mon planning" : "Planning hebdomadaire"}
        subtitle={`Semaine du ${fmtDate(days[0]!, { day: "numeric", month: "long" })} au ${fmtDate(days[6]!, { day: "numeric", month: "long", year: "numeric" })}`}
        actions={
          <>
            <div className="flex items-center rounded-md border bg-card">
              <Button variant="ghost" size="icon" aria-label="Semaine précédente" onClick={() => setMonday(addDays(monday, -7))}><ChevronLeft /></Button>
              <Button variant="ghost" size="sm" onClick={() => setMonday(mondayOf(new Date()))}>Cette semaine</Button>
              <Button variant="ghost" size="icon" aria-label="Semaine suivante" onClick={() => setMonday(addDays(monday, 7))}><ChevronRight /></Button>
            </div>
            {role !== "Employee" && (
              <Select value={dept} onValueChange={setDept}>
                <SelectTrigger className="w-40" aria-label="Département"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les départements</SelectItem>
                  {DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            {editable && (
              <Button disabled={isPublished} onClick={() => { publish(monday); toast.success("Planning publié", { description: "Les employés peuvent maintenant le consulter." }); }}>
                {isPublished ? <CheckCircle2 /> : <Send />}{isPublished ? "Publié" : "Publish Planning"}
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge variant={isPublished ? "default" : "secondary"}>{isPublished ? "Publié" : "Brouillon"}</Badge>
        {SHIFT_CODES.map((c) => (
          <span key={c} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn("rounded px-1.5 py-0.5 text-[11px] font-bold", SHIFT_CLASS[c])}>{c}</span>{SHIFT_INFO[c].label}
          </span>
        ))}
        {editable && <span className="text-xs text-muted-foreground sm:ml-auto">Cliquez sur une case pour modifier le shift.</span>}
      </div>

      {role === "Employee" && !isPublished ? (
        <div className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">Le planning de cette semaine n'est pas encore publié.</div>
      ) : (
        <>
          {/* Desktop grid */}
          <div className="hidden overflow-hidden rounded-xl border bg-card shadow-soft md:block">
            <table className="w-full table-fixed text-sm">
              <thead>
                <tr className="border-b bg-muted/60">
                  <th className="w-56 px-4 py-3 text-left font-semibold">Employé</th>
                  {days.map((d, i) => (
                    <th key={d} className="border-l px-2 py-3 text-center font-semibold">
                      <div>{DAY_NAMES[i]}</div>
                      <div className="text-xs font-normal text-muted-foreground">{fmtDate(d)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map((g) => (
                <tbody key={g.dept}>
                  <tr><td colSpan={8} className="bg-secondary px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary-foreground">{g.dept} · {g.list.length}</td></tr>
                  {g.list.map((e) => (
                    <tr key={e.id} className="border-b last:border-0">
                      <td className="border-r-0 px-4 py-2">
                        <div className="truncate font-medium">{e.prenom} {e.nom}</div>
                        <div className="truncate text-xs text-muted-foreground">{e.position}</div>
                      </td>
                      {days.map((d) => {
                        const c = code(e, d);
                        return (
                          <td key={d} className="border-l p-1.5">
                            <button type="button" disabled={!editable} onClick={() => setEditing({ emp: e, date: d })}
                              title={`${SHIFT_INFO[c].label} · ${SHIFT_INFO[c].hours}`}
                              className={cn("h-11 w-full rounded-md font-bold transition", SHIFT_CLASS[c], editable && "hover:ring-2 hover:ring-ring cursor-pointer")}>
                              {c}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-6 md:hidden">
            {groups.map((g) => (
              <section key={g.dept}>
                <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{g.dept}</h2>
                <div className="space-y-3">
                  {g.list.map((e) => (
                    <div key={e.id} className="rounded-xl border bg-card p-4 shadow-soft">
                      <div className="mb-3 min-w-0">
                        <div className="truncate font-semibold">{e.prenom} {e.nom}</div>
                        <div className="truncate text-xs text-muted-foreground">{e.position}</div>
                      </div>
                      <div className="grid grid-cols-7 gap-1">
                        {days.map((d, i) => {
                          const c = code(e, d);
                          return (
                            <button key={d} type="button" disabled={!editable} onClick={() => setEditing({ emp: e, date: d })}
                              className={cn("flex flex-col items-center rounded-md py-2 text-xs font-bold", SHIFT_CLASS[c])}>
                              <span className="text-[10px] font-medium opacity-75">{DAY_NAMES[i]}</span>{c}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-md">
          {editing && (
            <>
              <DialogHeader>
                <DialogTitle>{editing.emp.prenom} {editing.emp.nom}</DialogTitle>
                <DialogDescription>{fmtDate(editing.date, { weekday: "long", day: "numeric", month: "long" })} · {editing.emp.position}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-2">
                {SHIFT_CODES.map((c) => {
                  const active = code(editing.emp, editing.date) === c;
                  return (
                    <button key={c} type="button"
                      onClick={() => { setShift(editing.emp.id, editing.date, c); setEditing(null); }}
                      className={cn("flex items-center gap-3 rounded-lg border p-3 text-left transition hover:bg-muted", active && "border-primary ring-2 ring-primary/30")}>
                      <span className={cn("grid h-10 w-12 shrink-0 place-items-center rounded-md font-bold", SHIFT_CLASS[c])}>{c}</span>
                      <span className="min-w-0">
                        <span className="block font-medium">{SHIFT_INFO[c].label}</span>
                        <span className="block text-xs text-muted-foreground">{SHIFT_INFO[c].hours}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
