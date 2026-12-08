import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Plus, FileText } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, useEmployeeName } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { canEditPlanning, useStore } from "@/lib/store";
import { fmtDate, type Absence } from "@/lib/data";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/absences")({
  head: () => pageHead("Absences", "Enregistrement et suivi des absences du personnel."),
  component: AbsencesPage,
});

function AbsencesPage() {
  const { role, absences, setAbsences, employees, currentEmployeeId } = useStore();
  const name = useEmployeeName();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<Absence["type"]>("Normale");
  const [period, setPeriod] = useState<Absence["period"]>("Journée complète");
  const [emp, setEmp] = useState("");
  const isDirector = canEditPlanning(role);
  const list = role === "Employee" ? absences.filter((a) => a.employeeId === currentEmployeeId) : absences;

  const submit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (!emp) { toast.error("Choisissez un employé."); return; }
    const f = new FormData(ev.currentTarget);
    const file = f.get("certificate");
    const end = String(f.get("end") ?? "");
    setAbsences((as) => [{
      id: crypto.randomUUID(), employeeId: emp, startDate: String(f.get("start")), endDate: end || null,
      type, period, certificate: file instanceof File && file.name ? file.name : null, reason: String(f.get("reason")),
    }, ...as]);
    setOpen(false); setEmp("");
    toast.success("Absence enregistrée");
  };

  return (
    <>
      <PageHeader title="Absences" subtitle="Absences normales et maladie, journée complète ou demi-journée."
        actions={isDirector && <Button onClick={() => setOpen(true)}><Plus />Enregistrer une absence</Button>} />
      <div className="grid gap-3">
        {list.length === 0 && <div className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">Aucune absence enregistrée.</div>}
        {list.map((a) => (
          <div key={a.id} className="rounded-xl border bg-card p-4 shadow-soft">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <div className="truncate font-semibold">{name(a.employeeId)}</div>
                <div className="text-sm">
                  {fmtDate(a.startDate, { day: "numeric", month: "short", year: "numeric" })} → {a.endDate ? fmtDate(a.endDate, { day: "numeric", month: "short", year: "numeric" }) : <span className="italic text-muted-foreground">date de retour inconnue</span>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{a.reason}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <Badge variant={a.type === "Maladie" ? "destructive" : "secondary"}>{a.type}</Badge>
                <span className="text-xs text-muted-foreground">{a.period}</span>
              </div>
            </div>
            {a.certificate && <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs"><FileText className="size-3.5" />{a.certificate}</div>}
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form onSubmit={submit} className="grid gap-4">
            <DialogHeader><DialogTitle>Enregistrer une absence</DialogTitle></DialogHeader>
            <div className="grid gap-1.5">
              <Label>Employé</Label>
              <Select value={emp} onValueChange={setEmp}>
                <SelectTrigger aria-label="Employé"><SelectValue placeholder="Choisir…" /></SelectTrigger>
                <SelectContent>{employees.filter((e) => e.isActive).map((e) => <SelectItem key={e.id} value={e.id}>{e.prenom} {e.nom}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5"><Label>Type</Label>
                <Select value={type} onValueChange={(v) => setType(v as Absence["type"])}>
                  <SelectTrigger aria-label="Type"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="Normale">Normale</SelectItem><SelectItem value="Maladie">Maladie</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5"><Label>Durée</Label>
                <Select value={period} onValueChange={(v) => setPeriod(v as Absence["period"])}>
                  <SelectTrigger aria-label="Durée"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="Journée complète">Journée complète</SelectItem><SelectItem value="Demi-journée">Demi-journée</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5"><Label htmlFor="start">Début</Label><Input id="start" name="start" type="date" required /></div>
              <div className="grid gap-1.5"><Label htmlFor="end">Fin {type === "Maladie" && <span className="text-muted-foreground">(optionnel)</span>}</Label><Input id="end" name="end" type="date" required={type !== "Maladie"} /></div>
            </div>
            {type === "Maladie" && <div className="grid gap-1.5"><Label htmlFor="certificate">Certificat médical</Label><Input id="certificate" name="certificate" type="file" accept=".pdf,image/*" /></div>}
            <div className="grid gap-1.5"><Label htmlFor="reason">Motif</Label><Textarea id="reason" name="reason" /></div>
            <DialogFooter><Button type="submit">Enregistrer</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
