import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { AppShell } from "../components/AppShell";
import { LoadingLine } from "../components/ui";
import { ROUTES } from "../shared/constants";
import { getSession, hasPermission } from "../shared/session";

const LoginPage = lazy(() =>
  import("../pages/LoginPage").then((module) => ({
    default: module.LoginPage,
  })),
);
const ForgotPasswordPage = lazy(() =>
  import("../pages/ForgotPasswordPage").then((module) => ({
    default: module.ForgotPasswordPage,
  })),
);
const ExecutiveDashboardPage = lazy(() =>
  import("../pages/ExecutiveDashboardPage").then((module) => ({
    default: module.ExecutiveDashboardPage,
  })),
);
const SchoolListPage = lazy(() =>
  import("../pages/SchoolListPage").then((module) => ({
    default: module.SchoolListPage,
  })),
);
const SchoolSettingsPage = lazy(() =>
  import("../pages/SchoolSettingsPage").then((module) => ({
    default: module.SchoolSettingsPage,
  })),
);
const RolePermissionMatrixPage = lazy(() =>
  import("../pages/RolePermissionMatrixPage").then((module) => ({
    default: module.RolePermissionMatrixPage,
  })),
);
const UserManagementPage = lazy(() =>
  import("../pages/UserManagementPage").then((module) => ({
    default: module.UserManagementPage,
  })),
);
const AuditLogViewerPage = lazy(() =>
  import("../pages/AuditLogViewerPage").then((module) => ({
    default: module.AuditLogViewerPage,
  })),
);

function RequireAuth() {
  return getSession() ? <Outlet /> : <Navigate to={ROUTES.login} replace />;
}
function PublicOnly({ children }: { children: ReactNode }) {
  return getSession() ? <Navigate to={ROUTES.dashboard} replace /> : children;
}
function RequirePermission({
  permission,
  children,
}: {
  permission: string;
  children: ReactNode;
}) {
  return hasPermission(permission) ? (
    children
  ) : (
    <section className="forbidden">
      <p className="eyebrow">Access denied</p>
      <h1>This workspace is not available to your role.</h1>
      <p>Ask a school administrator to review your permissions.</p>
    </section>
  );
}
const lazyPage = (page: ReactNode) => (
  <Suspense
    fallback={
      <div className="route-loading">
        <LoadingLine />
      </div>
    }
  >
    {page}
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: ROUTES.login,
    element: <PublicOnly>{lazyPage(<LoginPage />)}</PublicOnly>,
  },
  {
    path: ROUTES.forgotPassword,
    element: <PublicOnly>{lazyPage(<ForgotPasswordPage />)}</PublicOnly>,
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          {
            index: true,
            element: (
              <RequirePermission permission="dashboard.read">
                {lazyPage(<ExecutiveDashboardPage />)}
              </RequirePermission>
            ),
          },
          {
            path: "schools",
            element: (
              <RequirePermission permission="schools.read">
                {lazyPage(<SchoolListPage />)}
              </RequirePermission>
            ),
          },
          {
            path: "settings",
            element: (
              <RequirePermission permission="settings.read">
                {lazyPage(<SchoolSettingsPage />)}
              </RequirePermission>
            ),
          },
          {
            path: "roles",
            element: (
              <RequirePermission permission="roles.read">
                {lazyPage(<RolePermissionMatrixPage />)}
              </RequirePermission>
            ),
          },
          {
            path: "users",
            element: (
              <RequirePermission permission="users.read">
                {lazyPage(<UserManagementPage />)}
              </RequirePermission>
            ),
          },
          {
            path: "audit",
            element: (
              <RequirePermission permission="audit.read">
                {lazyPage(<AuditLogViewerPage />)}
              </RequirePermission>
            ),
          },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to={ROUTES.dashboard} replace /> },
]);
