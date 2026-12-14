import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import {
  Activity,
  Building2,
  ChevronDown,
  Command,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { authService } from "../services/auth.service";
import { hasPermission } from "../features/auth/domain/permissions";
import { authSessionStorage } from "../features/auth/infrastructure/sessionStorage";
import { ROUTES } from "../shared/constants";

const links = [
  {
    to: ROUTES.dashboard,
    label: "Overview",
    icon: LayoutDashboard,
    permission: "dashboard.read",
  },
  {
    to: ROUTES.schools,
    label: "Schools",
    icon: Building2,
    permission: "schools.read",
  },
  {
    to: ROUTES.settings,
    label: "School settings",
    icon: Settings2,
    permission: "settings.read",
  },
  {
    to: ROUTES.roles,
    label: "Roles & access",
    icon: ShieldCheck,
    permission: "roles.read",
  },
  {
    to: ROUTES.users,
    label: "User directory",
    icon: Users,
    permission: "users.read",
  },
  {
    to: ROUTES.audit,
    label: "Audit trail",
    icon: Activity,
    permission: "audit.read",
  },
];

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const session = authSessionStorage.get();
  const displayName =
    session?.user.roles[0]?.replaceAll("_", " ") ?? "School team";
  const visibleLinks = links.filter((link) =>
    hasPermission(session, link.permission),
  );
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
    <div className="app-shell">
      <aside className={`sidebar ${drawerOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Command size={19} />
          </div>
          <div>
            <strong>Northstar</strong>
            <span>School operations</span>
          </div>
          <button
            className="icon-button drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>
        <div className="school-switcher">
          <span className="school-avatar">NS</span>
          <span>
            <b>Northstar Academy</b>
            <small>Academic year 2025-26</small>
          </span>
          <ChevronDown size={15} />
        </div>
        <p className="nav-label">Workspace</p>
        <nav className="primary-nav">
          {visibleLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === ROUTES.dashboard}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-note">
            <span className="help-dot" />
            <span>
              System status<strong>All services operational</strong>
            </span>
          </div>
          <button className="profile-row" onClick={() => void logout()}>
            <span className="profile-avatar">{displayName.slice(0, 1)}</span>
            <span className="profile-copy">
              <b>{displayName}</b>
              <small>Sign out</small>
            </span>
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      {drawerOpen && (
        <button
          className="drawer-scrim"
          aria-label="Close navigation"
          onClick={() => setDrawerOpen(false)}
        />
      )}
      <div className="workspace">
        <header className="topbar">
          <button
            className="icon-button menu-button"
            aria-label="Open navigation"
            onClick={() => setDrawerOpen(true)}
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
