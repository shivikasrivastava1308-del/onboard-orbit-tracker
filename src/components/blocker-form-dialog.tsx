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
  BLOCKER_STATUSES,
  LIMITS,
  PRIORITIES,
  validateBlocker,
  type Blocker,
  type BlockerField,
  type BlockerInput,
  type BlockerStatus,
  type FieldErrors,
  type Priority,
} from "@/lib/onboarding";

const FIELD_ORDER: BlockerField[] = ["clientId", "description", "owner", "dueDate", "status"];

export function BlockerFormDialog({
  open,
  onOpenChange,
  blocker,
  defaultClientId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blocker?: Blocker | undefined;
  defaultClientId?: string | undefined;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{blocker ? "Edit blocker" : "Add blocker"}</DialogTitle>
          <DialogDescription>
            Say what is stuck, who owns the next action and when it is due. Demo data only.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <BlockerForm
            key={blocker?.id ?? "new"}
            blocker={blocker}
            defaultClientId={defaultClientId}
            onDone={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function BlockerForm({
  blocker,
  defaultClientId,
  onDone,
}: {
  blocker?: Blocker | undefined;
  defaultClientId?: string | undefined;
  onDone: () => void;
}) {
  const { clients, blockers, addBlocker, updateBlocker } = useTracker();
  const [clientId, setClientId] = useState(blocker?.clientId ?? defaultClientId ?? "");
  const [description, setDescription] = useState(blocker?.description ?? "");
  const [owner, setOwner] = useState(blocker?.owner ?? "");
  const [dueDate, setDueDate] = useState(blocker?.dueDate ?? "");
  const [priority, setPriority] = useState<Priority>(blocker?.priority ?? "medium");
  const [status, setStatus] = useState<BlockerStatus>(blocker?.status ?? "open");
  const [errors, setErrors] = useState<FieldErrors<BlockerField>>({});

  const sortedClients = [...clients].sort((a, b) => a.name.localeCompare(b.name));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const input: BlockerInput = {
      clientId,
      description: description.trim(),
      owner: owner.trim(),
      dueDate,
      priority,
      status,
    };
    const found = validateBlocker(input, { clients, blockers });
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError("blocker", FIELD_ORDER, found);
      return;
    }
    if (blocker) {
      updateBlocker(blocker.id, input);
      toast.success("Blocker updated");
    } else {
      addBlocker(input);
      toast.success("Blocker added");
    }
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      <FormField id="blocker-clientId" label="Client" required error={errors.clientId}>
        {(control) => (
          <Select value={clientId} onValueChange={setClientId}>
            <SelectTrigger {...control}>
              <SelectValue placeholder="Choose a client" />
            </SelectTrigger>
            <SelectContent>
              {sortedClients.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                  {c.completed ? " (complete)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </FormField>

      <FormField
        id="blocker-description"
        label="What is blocking this client?"
        required
        error={errors.description}
        hint={`${description.length}/${LIMITS.description} characters. No sensitive or personal details.`}
      >
        {(control) => (
          <Textarea
            {...control}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={LIMITS.description}
            rows={3}
            placeholder="e.g. Sample data file is missing a required column"
          />
        )}
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="blocker-owner"
          label="Blocker owner"
          required
          error={errors.owner}
          hint="Who takes the next action."
        >
          {(control) => (
            <Input
              {...control}
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              maxLength={LIMITS.owner}
              placeholder="e.g. Sam Example"
              autoComplete="off"
            />
          )}
        </FormField>

        <FormField id="blocker-dueDate" label="Due date" required error={errors.dueDate}>
          {(control) => (
            <Input
              {...control}
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          )}
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="blocker-priority" label="Priority">
          {(control) => (
            <Select value={priority} onValueChange={(value) => setPriority(value as Priority)}>
              <SelectTrigger {...control}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>

        <FormField id="blocker-status" label="Status" error={errors.status}>
          {(control) => (
            <Select value={status} onValueChange={(value) => setStatus(value as BlockerStatus)}>
              <SelectTrigger {...control}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BLOCKER_STATUSES.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
      </div>

      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">{blocker ? "Save changes" : "Add blocker"}</Button>
      </DialogFooter>
    </form>
  );
}
