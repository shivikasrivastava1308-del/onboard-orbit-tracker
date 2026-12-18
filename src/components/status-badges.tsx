import { AlertTriangle, CheckCircle2, CircleDot, Clock, Loader } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  BLOCKER_STATUSES,
  CLIENT_STATUSES,
  PRIORITIES,
  STAGES,
  labelOf,
  type BlockerStatus,
  type ClientFlags,
  type ClientStatus,
  type Priority,
  type StageId,
} from "@/lib/onboarding";

type Tone = "success" | "warning" | "danger" | "neutral" | "accent";

const TONES: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-destructive-soft text-destructive",
  neutral: "bg-muted text-muted-foreground",
  accent: "bg-primary-soft text-primary",
};

export function Pill({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const CLIENT_TONE: Record<ClientStatus, Tone> = {
  on_track: "success",
  blocked: "warning",
  overdue: "danger",
  complete: "neutral",
};

const CLIENT_ICON: Record<ClientStatus, ReactNode> = {
  on_track: <CircleDot aria-hidden="true" />,
  blocked: <AlertTriangle aria-hidden="true" />,
  overdue: <Clock aria-hidden="true" />,
  complete: <CheckCircle2 aria-hidden="true" />,
};

/** Main status, plus an extra Overdue pill when a blocked client is also past its target date. */
export function ClientStatusBadges({ flags }: { flags: ClientFlags }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <Pill tone={CLIENT_TONE[flags.status]}>
        {CLIENT_ICON[flags.status]}
        {labelOf(CLIENT_STATUSES, flags.status)}
      </Pill>
      {flags.status === "blocked" && flags.isOverdue ? (
        <Pill tone="danger">
          <Clock aria-hidden="true" />
          Overdue
        </Pill>
      ) : null}
    </span>
  );
}

export function StageBadge({ stage }: { stage: StageId }) {
  const index = STAGES.findIndex((s) => s.id === stage);
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm">
      <span className="flex gap-0.5" aria-hidden="true">
        {STAGES.map((s, i) => (
          <span
            key={s.id}
            className={cn("h-1.5 w-3 rounded-full", i <= index ? "bg-primary" : "bg-border")}
          />
        ))}
      </span>
      {labelOf(STAGES, stage)}
    </span>
  );
}

const BLOCKER_TONE: Record<BlockerStatus, Tone> = {
  open: "warning",
  in_progress: "accent",
  resolved: "neutral",
};

export function BlockerStatusBadge({ status }: { status: BlockerStatus }) {
  return (
    <Pill tone={BLOCKER_TONE[status]}>
      {status === "resolved" ? (
        <CheckCircle2 aria-hidden="true" />
      ) : status === "in_progress" ? (
        <Loader aria-hidden="true" />
      ) : (
        <CircleDot aria-hidden="true" />
      )}
      {labelOf(BLOCKER_STATUSES, status)}
    </Pill>
  );
}

const PRIORITY_DOT: Record<Priority, string> = {
  high: "bg-destructive",
  medium: "bg-warning",
  low: "bg-muted-foreground/50",
};

export function PriorityLabel({ priority }: { priority: Priority }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm">
      <span className={cn("size-1.5 rounded-full", PRIORITY_DOT[priority])} aria-hidden="true" />
      {labelOf(PRIORITIES, priority)}
    </span>
  );
}
