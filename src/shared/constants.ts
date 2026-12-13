export const ROUTES = {
  login: "/login",
  forgotPassword: "/forgot-password",
  dashboard: "/",
  schools: "/schools",
  settings: "/settings",
  roles: "/roles",
  users: "/users",
  audit: "/audit",
} as const;
export const CORE_PERMISSIONS = [
  { id: 1, code: "dashboard.read", label: "Dashboard" },
  { id: 2, code: "schools.read", label: "View schools" },
  { id: 3, code: "schools.write", label: "Manage schools" },
  { id: 4, code: "settings.read", label: "View settings" },
  { id: 5, code: "settings.write", label: "Manage settings" },
  { id: 6, code: "roles.read", label: "View roles" },
  { id: 7, code: "roles.write", label: "Manage roles" },
  { id: 8, code: "users.read", label: "View users" },
  { id: 9, code: "users.write", label: "Manage users" },
  { id: 10, code: "audit.read", label: "View audit logs" },
];
