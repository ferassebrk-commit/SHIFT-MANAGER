import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { PageHeader } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { canEditPlanning, useStore } from "@/lib/store";
import { DEPARTMENTS } from "@/lib/data";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/employes")({
  head: () => pageHead("Employés", "Liste du personnel par département, poste et rôle."),
  component: EmployeesPage,
});

const ROLE_FR = { Admin: "Admin", Director: "Directeur", Manager: "Manager", Employee: "Employé" } as const;

function EmployeesPage() {
  const { role, employees, setEmployees } = useStore();
  const [q, setQ] = useState("");
  const editable = canEditPlanning(role);
  if (role === "Employee") return <PageHeader title="Employés" subtitle="Cette page est réservée à la direction." />;
  const filtered = employees.filter((e) => `${e.prenom} ${e.nom} ${e.position}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Employés" subtitle={`${employees.filter((e) => e.isActive).length} employés actifs`}
        actions={<Input placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} className="w-56" />} />
      {DEPARTMENTS.map((d) => {
        const list = filtered.filter((e) => e.department === d);
        if (!list.length) return null;
        return (
          <section key={d} className="mb-8">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">{d}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((e) => (
                <div key={e.id} className={`rounded-xl border bg-card p-4 shadow-soft ${e.isActive ? "" : "opacity-60"}`}>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-accent font-bold text-accent-foreground">{e.prenom[0]}{e.nom[0]}</span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{e.prenom} {e.nom}</div>
                      <div className="truncate text-xs text-muted-foreground">{e.position}</div>
                    </div>
                    <Badge variant="outline">{ROLE_FR[e.role]}</Badge>
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                    <div className="flex min-w-0 items-center gap-2"><Mail className="size-3.5 shrink-0" /><span className="truncate">{e.email}</span></div>
                    <div className="flex items-center gap-2"><Phone className="size-3.5 shrink-0" />{e.phone}</div>
                  </div>
                  {editable && (
                    <label className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
                      Actif
                      <Switch checked={e.isActive} onCheckedChange={(v) => setEmployees((es) => es.map((x) => (x.id === e.id ? { ...x, isActive: v } : x)))} />
                    </label>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
