import { Link } from "@tanstack/react-router";
import {
  ClipboardList,
  LayoutDashboard,
  RotateCcw,
  ShieldAlert,
  TriangleAlert,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useTracker } from "@/components/tracker-store";

const NAV_CLASS =
  "inline-flex shrink-0 items-center gap-2 border-b-2 border-transparent px-2.5 py-3 sm:px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring rounded-t-md data-[status=active]:border-primary data-[status=active]:text-foreground [&_svg]:size-4 max-sm:[&_svg]:hidden";

export function AppShell({ children }: { children: ReactNode }) {
  const { resetDemoData, ready } = useTracker();

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 pt-5 pb-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  Client onboarding
                </h1>
                <span className="rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  Demo workspace · fictional data
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                See where every client is, what is blocking them and who owns the next action.
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" disabled={!ready} className="shrink-0">
                  <RotateCcw aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">Reset demo data</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes every client and blocker you added or changed in this browser and
                    restores the original fictional sample. It cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      resetDemoData();
                      toast.success("Demo data reset to the original sample");
                    }}
                  >
                    Yes, reset
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <nav aria-label="Main" className="-mx-1 flex overflow-x-auto sm:gap-1">
            <Link to="/" activeOptions={{ exact: true }} className={NAV_CLASS}>
              <LayoutDashboard aria-hidden="true" />
              Overview
            </Link>
            <Link to="/clients" className={NAV_CLASS}>
              <Users aria-hidden="true" />
              Clients
            </Link>
            <Link to="/blockers" className={NAV_CLASS}>
              <TriangleAlert aria-hidden="true" />
              Blockers
            </Link>
            <Link to="/plan" className={NAV_CLASS}>
              <ClipboardList aria-hidden="true" />
              Project plan
            </Link>
          </nav>
        </div>
      </header>

      <div className="border-b bg-primary-soft">
        <p className="mx-auto flex max-w-6xl items-start gap-2 px-4 py-2 text-xs text-accent-foreground sm:px-6 sm:text-sm">
          <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            <strong className="font-semibold">
              Demo data only — do not enter real client information.
            </strong>{" "}
            Every company and person shown here is made up.
          </span>
        </p>
      </div>

      <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}

export function PageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function LoadingPanel() {
  return (
    <div role="status" className="grid gap-4">
      <span className="sr-only">Loading demo data…</span>
      <div className="h-8 w-48 animate-pulse rounded-md bg-muted" />
      <div className="h-28 animate-pulse rounded-xl bg-muted" />
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <p className="text-sm font-medium">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
