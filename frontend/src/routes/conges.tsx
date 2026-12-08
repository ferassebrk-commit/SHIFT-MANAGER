import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Check, X, Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, useEmployeeName } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { canEditPlanning, useStore } from "@/lib/store";
import { fmtDate, toISO, type LeaveRequest } from "@/lib/data";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/conges")({
  head: () => pageHead("Congés", "Demandes de congé du personnel et leur validation."),
  component: LeavesPage,
});

const STATUS: Record<LeaveRequest["status"], { label: string; cls: string }> = {
  Pending: { label: "En attente", cls: "bg-shift-c text-shift-c-foreground" },
  Approved: { label: "Approuvée", cls: "bg-shift-m text-shift-m-foreground" },
  Rejected: { label: "Refusée", cls: "bg-destructive/15 text-destructive" },
};

function LeavesPage() {
  const { role, leaves, setLeaves, currentEmployeeId } = useStore();
  const name = useEmployeeName();
  const [open, setOpen] = useState(false);
  const isDirector = canEditPlanning(role);
  const list = (role === "Employee" ? leaves.filter((l) => l.employeeId === currentEmployeeId) : leaves)
    .slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const review = (id: string, status: LeaveRequest["status"]) => {
    setLeaves((ls) => ls.map((l) => (l.id === id ? { ...l, status } : l)));
    toast.success(status === "Approved" ? "Demande approuvée" : "Demande refusée");
  };

  const submit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const startDate = String(f.get("start")), endDate = String(f.get("end"));
    if (endDate < startDate) { toast.error("La date de fin doit suivre la date de début."); return; }
    setLeaves((ls) => [...ls, { id: crypto.randomUUID(), employeeId: currentEmployeeId, startDate, endDate, reason: String(f.get("reason")), status: "Pending", createdAt: toISO(new Date()) }]);
    setOpen(false);
    toast.success("Demande envoyée", { description: "Le Directeur va l'examiner." });
  };

  return (
    <>
      <PageHeader title={role === "Employee" ? "Mes demandes de congé" : "Demandes de congé"}
        subtitle={isDirector ? "Acceptez ou refusez les demandes du personnel." : "Suivez le statut de vos demandes."}
        actions={role === "Employee" && <Button onClick={() => setOpen(true)}><Plus />Nouvelle demande</Button>} />

      <div className="grid gap-3">
        {list.length === 0 && <div className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">Aucune demande.</div>}
        {list.map((l) => (
          <div key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-card p-4 shadow-soft sm:flex">
            <div className="min-w-0 sm:flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {role !== "Employee" && <span className="font-semibold">{name(l.employeeId)}</span>}
                <span className="text-sm">{fmtDate(l.startDate, { day: "numeric", month: "short" })} → {fmtDate(l.endDate, { day: "numeric", month: "short", year: "numeric" })}</span>
              </div>
              <p className="mt-1 truncate text-sm text-muted-foreground">{l.reason}</p>
            </div>
            <Badge className={`${STATUS[l.status].cls} shrink-0 border-0`}>{STATUS[l.status].label}</Badge>
            {isDirector && l.status === "Pending" && (
              <div className="col-span-2 flex gap-2">
                <Button size="sm" onClick={() => review(l.id, "Approved")}><Check />Accepter</Button>
                <Button size="sm" variant="outline" onClick={() => review(l.id, "Rejected")}><X />Refuser</Button>
              </div>
            )}
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form onSubmit={submit} className="grid gap-4">
            <DialogHeader><DialogTitle>Nouvelle demande de congé</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5"><Label htmlFor="start">Date de début</Label><Input id="start" name="start" type="date" required /></div>
              <div className="grid gap-1.5"><Label htmlFor="end">Date de fin</Label><Input id="end" name="end" type="date" required /></div>
            </div>
            <div className="grid gap-1.5"><Label htmlFor="reason">Raison</Label><Textarea id="reason" name="reason" required /></div>
            <DialogFooter><Button type="submit">Envoyer la demande</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
