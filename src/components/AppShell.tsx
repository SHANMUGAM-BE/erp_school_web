import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { Menu } from "lucide-react";
import { authService } from "../services/auth.service";
import { hasPermission } from "../features/auth/domain/permissions";
import { authSessionStorage } from "../features/auth/infrastructure/sessionStorage";
import { ROUTES } from "../shared/constants";
import {
  filterNavigationItems,
  isEditableShortcutTarget,
  NAVIGATION_ITEMS,
} from "./navigation/navigationModel";
import { NavigationSidebar } from "./navigation/NavigationSidebar";

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function useMobileNavigation() {
  const [isMobile, setIsMobile] = useState(() =>
    window.matchMedia("(max-width: 760px)").matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 760px)");
    const updateViewport = () => setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener("change", updateViewport);
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  return isMobile;
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useMobileNavigation();
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarRef = useRef<HTMLElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const session = authSessionStorage.get();
  const displayName =
    session?.user.roles[0]?.replaceAll("_", " ") ?? "School team";
  const visibleNavigation = filterNavigationItems(
    NAVIGATION_ITEMS,
    (permission) => hasPermission(session, permission),
  );

  useEffect(() => {
    if (!isMobile) setMobileOpen(false);
  }, [isMobile]);

  useEffect(() => {
    if (!isMobile || !mobileOpen) return;

    const sidebar = sidebarRef.current;
    const workspace = workspaceRef.current;
    if (!sidebar || !workspace) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousBodyOverflow = document.body.style.overflow;
    const wasWorkspaceInert = workspace.inert;
    workspace.inert = true;
    document.body.style.overflow = "hidden";

    const getFocusableElements = () =>
      Array.from(
        sidebar.querySelectorAll<HTMLElement>(focusableSelector),
      ).filter(
        (element) =>
          !element.hasAttribute("hidden") &&
          element.tabIndex >= 0 &&
          element.getClientRects().length > 0,
      );
    const firstFocusable = getFocusableElements()[0];
    firstFocusable?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusableElements = getFocusableElements();
      if (!focusableElements.length) {
        event.preventDefault();
        sidebar.focus();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      const focusIsOutside = !sidebar.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || focusIsOutside)) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || focusIsOutside)
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      workspace.inert = wasWorkspaceInert;
      document.body.style.overflow = previousBodyOverflow;
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [isMobile, mobileOpen]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (
        (!event.ctrlKey && !event.metaKey) ||
        event.altKey ||
        event.shiftKey
      ) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        isEditableShortcutTarget({
          tagName: target.tagName,
          isContentEditable: target.isContentEditable,
          contentEditable: target.getAttribute("contenteditable"),
        })
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === "k") {
        event.preventDefault();
        if (isMobile) setMobileOpen(true);
        else setCollapsed(false);
        requestAnimationFrame(() => searchRef.current?.focus());
      } else if (key === "b" && !isMobile) {
        event.preventDefault();
        setCollapsed((current) => !current);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [isMobile]);

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      navigate(ROUTES.login, {
        state: {
          authMessage:
            "Sign-out request failed. Your local session has been cleared.",
        },
      });
      return;
    }
    navigate(ROUTES.login);
  };

  return (
    <div
      className={`app-shell${collapsed && !isMobile ? " sidebar-is-collapsed" : ""}`}
    >
      <NavigationSidebar
        collapsed={collapsed}
        displayName={displayName}
        isMobile={isMobile}
        items={visibleNavigation}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onExpand={() => setCollapsed(false)}
        onLogout={() => void logout()}
        onNavigate={() => setMobileOpen(false)}
        onToggleCollapsed={() => setCollapsed((current) => !current)}
        pathname={location.pathname}
        searchRef={searchRef}
        sidebarRef={sidebarRef}
      />
      <div className="workspace" ref={workspaceRef}>
        <header className="topbar">
          <button
            aria-label="Open navigation"
            className="icon-button menu-button"
            onClick={() => setMobileOpen(true)}
            type="button"
          >
            <Menu size={19} />
          </button>
          <div className="breadcrumb">
            <span>Core foundation</span>
            <i>/</i>
            <b>Administration</b>
          </div>
          <div className="topbar-right">
            <span className="environment">
              <i />
              Live workspace
            </span>
            <span className="topbar-divider" />
            <span className="topbar-user">{displayName}</span>
          </div>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
