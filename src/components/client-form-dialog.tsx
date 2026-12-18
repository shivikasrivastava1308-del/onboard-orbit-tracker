import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormField, focusFirstError } from "@/components/form-field";
import { useTracker } from "@/components/tracker-store";
import {
  LIMITS,
  STAGES,
  validateClient,
  type Client,
  type ClientField,
  type ClientInput,
  type FieldErrors,
  type StageId,
} from "@/lib/onboarding";

const FIELD_ORDER: ClientField[] = ["name", "stage", "progress", "owner", "targetDate", "notes"];

export function ClientFormDialog({
  open,
  onOpenChange,
  client,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client?: Client | undefined;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{client ? "Edit client" : "Add client"}</DialogTitle>
          <DialogDescription>
            Demo data only. Use a made-up company name, never a real client.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <ClientForm
            key={client?.id ?? "new"}
            client={client}
            onDone={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function ClientForm({ client, onDone }: { client?: Client | undefined; onDone: () => void }) {
  const { clients, blockers, addClient, updateClient } = useTracker();
  const [name, setName] = useState(client?.name ?? "");
  const [stage, setStage] = useState<StageId>(client?.stage ?? "documents_received");
  const [completed, setCompleted] = useState(client?.completed ?? false);
  const [owner, setOwner] = useState(client?.owner ?? "");
  const [targetDate, setTargetDate] = useState(client?.targetDate ?? "");
  const [notes, setNotes] = useState(client?.notes ?? "");
  const [errors, setErrors] = useState<FieldErrors<ClientField>>({});

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const input: ClientInput = {
      name: name.trim(),
      // A completed onboarding has, by definition, reached Go-live.
      stage: completed ? "go_live" : stage,
      completed,
      owner: owner.trim(),
      targetDate,
      notes: notes.trim(),
    };
    const found = validateClient(input, { clients, blockers }, client?.id);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError("client", FIELD_ORDER, found);
      return;
    }
    if (client) {
      updateClient(client.id, input);
      toast.success(`${input.name} updated`);
    } else {
      addClient(input);
      toast.success(`${input.name} added`);
    }
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      <FormField id="client-name" label="Client name" required error={errors.name}>
        {(control) => (
          <Input
            {...control}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.name}
            placeholder="e.g. Lantern Sample Works"
            autoComplete="off"
          />
        )}
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="client-stage"
          label="Stage"
          error={errors.stage}
          {...(completed ? { hint: "Complete clients are always at Go-live." } : {})}
        >
          {(control) => (
            <Select
              value={completed ? "go_live" : stage}
              onValueChange={(value) => setStage(value as StageId)}
              disabled={completed}
            >
              <SelectTrigger {...control}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STAGES.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>

        <FormField id="client-progress" label="Status" error={errors.progress}>
          {(control) => (
            <Select
              value={completed ? "complete" : "in_progress"}
              onValueChange={(value) => setCompleted(value === "complete")}
            >
              <SelectTrigger {...control}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in_progress">In progress</SelectItem>
                <SelectItem value="complete">Complete</SelectItem>
              </SelectContent>
            </Select>
          )}
        </FormField>
      </div>
      <p className="-mt-2 text-xs text-muted-foreground">
        Blocked and Overdue are worked out for you: a client is Blocked while it has an unresolved
        blocker, and Overdue once its target go-live date has passed.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="client-owner"
          label="Owner"
          required
          error={errors.owner}
          hint="A made-up name or a role."
        >
          {(control) => (
            <Input
              {...control}
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              maxLength={LIMITS.owner}
              placeholder="e.g. Riley Sample"
              autoComplete="off"
            />
          )}
        </FormField>

        <FormField
          id="client-targetDate"
          label="Target go-live date"
          required
          error={errors.targetDate}
        >
          {(control) => (
            <Input
              {...control}
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          )}
        </FormField>
      </div>

      <FormField
        id="client-notes"
        label="Notes"
        error={errors.notes}
        hint={`${notes.length}/${LIMITS.notes} characters. No sensitive or personal details.`}
      >
        {(control) => (
          <Textarea
            {...control}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={LIMITS.notes}
            rows={3}
          />
        )}
      </FormField>

      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">{client ? "Save changes" : "Add client"}</Button>
      </DialogFooter>
    </form>
  );
}
