import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import type { LinkOptions } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";
import {
  CircleHelp,
  LayoutGrid,
  MessageCircle,
  Settings,
  X,
} from "lucide-react";
import {
  connectNavGroup,
  getProjectNavGroups,
} from "@/client/navigation/items";
import { ProjectSwitcher } from "@/client/features/projects/ProjectSwitcher";
import { SamSidebarPanel } from "@/client/features/sam/SamSidebarPanel";
import { useSession } from "@/lib/auth-client";
import { DataforseoUsageSidebarWidget } from "@/client/features/dataforseo-usage/DataforseoUsageSidebarWidget";
import { SeoTabs, SeoTab } from "@/client/components/seo-ui";
import { AccountMenu } from "@/client/layout/AccountMenu";
import { isHostedClientAuthMode } from "@/lib/auth-mode";

interface SidebarProps {
  projectId: string | null;
  onNavigate?: () => void;
  onClose?: () => void;
}

const navItemBaseClass =
  "flex items-center gap-2 rounded-sm px-2 py-1 text-[13px] text-base-content/70";

const navItemClass = `${navItemBaseClass} hover:bg-base-300/55 hover:text-base-content`;

const navItemActiveProps = {
  className: "bg-base-300 font-semibold text-base-content hover:bg-base-300",
};

function SidebarNavLink({
  icon: Icon,
  label,
  onNavigate,
  linkProps,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  onNavigate?: () => void;
  linkProps: LinkOptions;
}) {
  return (
    <Link
      onClick={onNavigate}
      activeOptions={{ exact: false, includeSearch: false }}
      {...linkProps}
      className={navItemClass}
      activeProps={navItemActiveProps}
    >
      <Icon className="size-3.5 shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  );
}

export function Sidebar({ projectId, onNavigate, onClose }: SidebarProps) {
  const navGroups = [
    ...(projectId ? getProjectNavGroups(projectId) : []),
    connectNavGroup,
  ];
  const navigate = useNavigate();
  const location = useLocation();
  const onSamRoute = location.pathname.includes("/sam");

  // PostHog-style sidebar tabs: Browse shows the regular nav, Chat shows the
  // SAM chat history. The tab is view state (switching to Browse leaves the
  // conversation open in the content panel), but the route wins: landing on
  // /sam selects Chat, navigating anywhere else flips back to Browse.
  const [view, setView] = useState<"browse" | "chat">(
    onSamRoute ? "chat" : "browse",
  );
  useEffect(() => {
    setView(onSamRoute ? "chat" : "browse");
  }, [onSamRoute]);

  const openChat = () => {
    setView("chat");
    if (!projectId) return;
    if (!onSamRoute) {
      void navigate({
        to: "/p/$projectId/sam",
        params: { projectId },
        search: {},
      });
      onNavigate?.();
    }
  };

  // Coming back from Chat, land on the dashboard rather than leaving the
  // conversation filling the content panel next to a Browse nav.
  const openBrowse = () => {
    setView("browse");
    if (!projectId || !onSamRoute) return;
    void navigate({ to: "/p/$projectId", params: { projectId } });
    onNavigate?.();
  };

  const isDrawer = Boolean(onClose);

  return (
    <div className="flex h-full w-[12.75rem] flex-col bg-base-200">
      {isDrawer ? (
        <>
          <div className="flex items-center justify-between px-2 pb-1.5 pt-2">
            <Link
              to="/"
              onClick={onNavigate}
              className="px-1 text-[13px] font-semibold text-base-content"
            >
              OpenSEO
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-xs btn-square"
              aria-label="Close sidebar"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="px-2 pb-1">
            <ProjectSwitcher
              activeProjectId={projectId}
              onCloseDrawer={onNavigate}
            />
          </div>
        </>
      ) : null}

      {projectId ? (
        <div className="px-2 pb-0.5 pt-1">
          <SeoTabs aria-label="Sidebar view" className="w-full">
            <SeoTab
              active={view === "browse"}
              onClick={openBrowse}
              className="flex-1"
            >
              <span className="inline-flex items-center justify-center gap-1">
                <LayoutGrid className="size-3.5" />
                Browse
              </span>
            </SeoTab>
            <SeoTab
              active={view === "chat"}
              onClick={openChat}
              className="flex-1"
            >
              <span className="inline-flex items-center justify-center gap-1">
                <MessageCircle className="size-3.5" />
                Chat
              </span>
            </SeoTab>
          </SeoTabs>
        </div>
      ) : null}

      {view === "chat" && projectId ? (
        <SamSidebarPanel projectId={projectId} onNavigate={onNavigate} />
      ) : (
        <nav className="min-h-0 flex-1 overflow-y-auto px-1.5 py-1">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-0.5">
              <div className="px-2 pb-0.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-base-content/40">
                {group.label}
              </div>
              {group.items.map((item) => {
                const { icon, label, ...linkProps } = item;
                return (
                  <SidebarNavLink
                    key={linkProps.to}
                    icon={icon}
                    label={label}
                    onNavigate={onNavigate}
                    linkProps={linkProps}
                  />
                );
              })}
            </div>
          ))}
        </nav>
      )}

      <SidebarFooter
        onNavigate={onNavigate}
        showAccountLinks={isDrawer}
      />
    </div>
  );
}

function SidebarFooter({
  onNavigate,
  showAccountLinks,
}: {
  onNavigate?: () => void;
  showAccountLinks: boolean;
}) {
  const { data: session } = useSession();
  const isHostedMode = isHostedClientAuthMode();
  const email = session?.user?.email;

  return (
    <div className="shrink-0 border-t border-base-300 px-1.5 py-1.5 pb-safe">
      {isHostedMode ? null : (
        <DataforseoUsageSidebarWidget onNavigate={onNavigate} />
      )}
      {showAccountLinks ? (
        <>
          <SidebarNavLink
            icon={CircleHelp}
            label="Help & Community"
            onNavigate={onNavigate}
            linkProps={{ to: "/support" }}
          />
          {email ? (
            <AccountMenu
              email={email}
              onNavigate={onNavigate}
              placement="top"
            />
          ) : (
            <SidebarNavLink
              icon={Settings}
              label="Settings"
              onNavigate={onNavigate}
              linkProps={{ to: "/settings" }}
            />
          )}
        </>
      ) : null}
    </div>
  );
}
