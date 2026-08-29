import { Link } from "@tanstack/react-router";
import { CircleHelp, Settings } from "lucide-react";
import { ProjectSwitcher } from "@/client/features/projects/ProjectSwitcher";
import { AccountMenu } from "@/client/layout/AccountMenu";
import { useSession } from "@/lib/auth-client";

export function AppTopBar({ projectId }: { projectId: string | null }) {
  const { data: session } = useSession();
  const email = session?.user?.email;

  return (
    <header className="seo-app-topbar hidden h-11 shrink-0 items-center gap-2 px-2 text-white md:flex">
      <Link
        to="/"
        className="shrink-0 px-2 text-[13px] font-semibold tracking-tight text-white"
      >
        OpenSEO
      </Link>

      <div className="min-w-0 max-w-56 flex-1">
        <ProjectSwitcher activeProjectId={projectId} variant="topbar" />
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-0.5">
        <Link
          to="/support"
          className="flex h-7 items-center gap-1 rounded px-2 text-[12px] text-white/85 hover:bg-white/10 hover:text-white"
        >
          <CircleHelp className="size-3.5" />
          Help
        </Link>
        {email ? (
          <>
            <Link
              to="/settings"
              aria-label="Settings"
              className="flex size-7 items-center justify-center rounded text-white/85 hover:bg-white/10 hover:text-white"
            >
              <Settings className="size-3.5" />
            </Link>
            <AccountMenu email={email} tone="inverse" />
          </>
        ) : (
          <Link
            to="/settings"
            className="flex h-7 items-center gap-1 rounded px-2 text-[12px] text-white/85 hover:bg-white/10 hover:text-white"
          >
            <Settings className="size-3.5" />
            Settings
          </Link>
        )}
      </div>
    </header>
  );
}
