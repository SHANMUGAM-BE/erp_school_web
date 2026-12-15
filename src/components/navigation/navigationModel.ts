import {
  Activity,
  Building2,
  LayoutDashboard,
  Settings2,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { ROUTES } from "../../shared/constants";

export interface NavigationLink {
  kind: "link";
  id: string;
  to: string;
  label: string;
  permission: string;
  icon: LucideIcon;
}

export interface NavigationGroup {
  kind: "group";
  id: string;
  label: string;
  icon: LucideIcon;
  children: readonly NavigationLink[];
}

export type NavigationItem = NavigationLink | NavigationGroup;

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  {
    kind: "link",
    id: "overview",
    to: ROUTES.dashboard,
    label: "Overview",
    permission: "dashboard.read",
    icon: LayoutDashboard,
  },
  {
    kind: "group",
    id: "school-management",
    label: "School management",
    icon: Building2,
    children: [
      {
        kind: "link",
        id: "schools",
        to: ROUTES.schools,
        label: "Schools",
        permission: "schools.read",
        icon: Building2,
      },
      {
        kind: "link",
        id: "settings",
        to: ROUTES.settings,
        label: "School settings",
        permission: "settings.read",
        icon: Settings2,
      },
    ],
  },
  {
    kind: "group",
    id: "access-management",
    label: "Access management",
    icon: ShieldCheck,
    children: [
      {
        kind: "link",
        id: "roles",
        to: ROUTES.roles,
        label: "Roles & access",
        permission: "roles.read",
        icon: ShieldCheck,
      },
      {
        kind: "link",
        id: "users",
        to: ROUTES.users,
        label: "User directory",
        permission: "users.read",
        icon: Users,
      },
    ],
  },
  {
    kind: "link",
    id: "audit",
    to: ROUTES.audit,
    label: "Audit trail",
    permission: "audit.read",
    icon: Activity,
  },
];

export function filterNavigationItems(
  items: readonly NavigationItem[],
  canAccess: (permission: string) => boolean,
): NavigationItem[] {
  return items.flatMap<NavigationItem>((item) => {
    if (item.kind === "link") return canAccess(item.permission) ? [item] : [];
    const children = item.children.filter((child) =>
      canAccess(child.permission),
    );
    return children.length ? [{ ...item, children }] : [];
  });
}

export interface NavigationSearchResult extends NavigationLink {
  parentLabel?: string;
}

export function searchNavigationItems(
  items: readonly NavigationItem[],
  query: string,
): NavigationSearchResult[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return [];

  return items.flatMap((item) => {
    if (item.kind === "link") {
      return item.label.toLocaleLowerCase().includes(normalizedQuery)
        ? [item]
        : [];
    }

    return item.children
      .filter((child) =>
        `${item.label} ${child.label}`
          .toLocaleLowerCase()
          .includes(normalizedQuery),
      )
      .map((child) => ({ ...child, parentLabel: item.label }));
  });
}

export function isNavigationPathActive(pathname: string, to: string): boolean {
  if (to === ROUTES.dashboard) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

export interface ShortcutTarget {
  tagName: string;
  isContentEditable: boolean;
  contentEditable: string | null;
}

export function isEditableShortcutTarget(
  target: ShortcutTarget | null,
): boolean {
  if (!target) return false;
  return (
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName.toUpperCase()) ||
    target.isContentEditable ||
    target.contentEditable?.toLowerCase() === "true"
  );
}
