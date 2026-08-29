import { Link } from "@tanstack/react-router";
import { CreditCard, LogOut, Settings, User } from "lucide-react";
import { ThemePreferenceMenuItems } from "@/client/components/ThemePreferenceMenuItems";
import { closeDropdown } from "@/client/lib/dropdown";
import { signOutAndRedirect } from "@/lib/auth-client";
import { isHostedClientAuthMode } from "@/lib/auth-mode";
import { BILLING_ROUTE } from "@/shared/billing";

export function AccountMenu({
  email,
  onNavigate,
  tone = "default",
  placement = "bottom",
}: {
  email: string;
  onNavigate?: () => void;
  tone?: "default" | "inverse";
  placement?: "top" | "bottom";
}) {
  const isHostedMode = isHostedClientAuthMode();
  const closeMenu = () => {
    closeDropdown();
    onNavigate?.();
  };

  const triggerClass =
    tone === "inverse"
      ? "flex h-7 max-w-48 items-center gap-1.5 rounded px-1.5 text-[12px] text-white/90 hover:bg-white/10"
      : "flex w-full items-center gap-2 rounded px-2 py-1.5 text-[13px] text-base-content/70 hover:bg-base-300/40 hover:text-base-content";

  return (
    <div
      className={`dropdown dropdown-end ${
        tone === "default" ? "w-full" : ""
      } ${placement === "top" ? "dropdown-top" : "dropdown-bottom"}`}
    >
      <button
        type="button"
        tabIndex={0}
        className={triggerClass}
        aria-label="Open account menu"
      >
        <User className="size-3.5 shrink-0" />
        <span className="truncate" data-ph-mask>
          {email}
        </span>
      </button>
      <ul
        tabIndex={0}
        className={`dropdown-content z-40 menu w-56 rounded border border-base-300 bg-base-100 p-1.5 shadow-md ${
          placement === "top" ? "mb-1" : "mt-1"
        }`}
      >
        <li>
          <Link to="/settings" onClick={closeMenu} className="text-[13px]">
            <Settings className="size-3.5" />
            Settings
          </Link>
        </li>
        {isHostedMode ? (
          <li>
            <Link
              to={BILLING_ROUTE}
              onClick={closeMenu}
              className="text-[13px]"
            >
              <CreditCard className="size-3.5" />
              Billing
            </Link>
          </li>
        ) : null}
        <ThemePreferenceMenuItems />
        {isHostedMode ? (
          <>
            <li
              aria-hidden
              className="pointer-events-none my-1 h-px bg-base-300 p-0"
            />
            <li>
              <button
                type="button"
                className="text-error text-[13px]"
                onClick={() => signOutAndRedirect()}
              >
                <LogOut className="size-3.5" />
                Sign out
              </button>
            </li>
          </>
        ) : null}
      </ul>
    </div>
  );
}
