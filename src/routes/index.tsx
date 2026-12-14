import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { AppShell } from "../components/AppShell";
import { LoadingLine } from "../components/ui";
import { createSchoolUseCases } from "../features/schools/application/use-cases/schoolUseCases";
import { schoolApiRepository } from "../features/schools/infrastructure/repositories/schoolApiRepository";
import { createSettingsUseCases } from "../features/settings/application/use-cases/settingsUseCases";
import { settingsApiRepository } from "../features/settings/infrastructure/repositories/settingsApiRepository";
import { createRolesPermissionsUseCases } from "../features/roles-permissions/application/use-cases/rolesPermissionsUseCases";
import { roleApiRepository } from "../features/roles-permissions/infrastructure/repositories/roleApiRepository";
import { createUserUseCases } from "../features/users/application/use-cases/userUseCases";
import { userApiRepository } from "../features/users/infrastructure/repositories/userApiRepository";
import { createAuditUseCases } from "../features/audit/application/use-cases/auditUseCases";
import { auditApiRepository } from "../features/audit/infrastructure/repositories/auditApiRepository";
import { createDashboardUseCases } from "../features/dashboard/application/use-cases/dashboardUseCases";
import { dashboardApiRepository } from "../features/dashboard/infrastructure/repositories/dashboardApiRepository";
import { hasPermission } from "../features/auth/domain/permissions";
import { authSessionStorage } from "../features/auth/infrastructure/sessionStorage";
import { ROUTES } from "../shared/constants";

const schoolUseCases = createSchoolUseCases(schoolApiRepository);
const settingsUseCases = createSettingsUseCases(settingsApiRepository);
const rolesPermissionsUseCases =
  createRolesPermissionsUseCases(roleApiRepository);
const userUseCases = createUserUseCases(userApiRepository);
const auditUseCases = createAuditUseCases(auditApiRepository);
const dashboardUseCases = createDashboardUseCases(dashboardApiRepository);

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
  import("../features/dashboard/presentation/pages/ExecutiveDashboardPage").then(
    (module) => ({
      default: module.ExecutiveDashboardPage,
    }),
  ),
);
const SchoolListPage = lazy(() =>
  import("../features/schools/presentation/pages/SchoolListPage").then(
    (module) => ({
      default: module.SchoolListPage,
    }),
  ),
);
const SettingsPage = lazy(() =>
  import("../features/settings/presentation/pages/SettingsPage").then(
    (module) => ({
      default: module.SettingsPage,
    }),
  ),
);

const RolePermissionMatrixPage = lazy(() =>
  import("../features/roles-permissions/presentation/pages/RolePermissionMatrixPage").then(
    (module) => ({
      default: module.RolePermissionMatrixPage,
    }),
  ),
);
const UserManagementPage = lazy(() =>
  import("../features/users/presentation/pages/UserManagementPage").then(
    (module) => ({
      default: module.UserManagementPage,
    }),
  ),
);
const AuditLogViewerPage = lazy(() =>
  import("../features/audit/presentation/pages/AuditLogViewerPage").then(
    (module) => ({
      default: module.AuditLogViewerPage,
    }),
  ),
);

function RequireAuth() {
  return authSessionStorage.get() ? (
    <Outlet />
  ) : (
    <Navigate to={ROUTES.login} replace />
  );
}
function PublicOnly({ children }: { children: ReactNode }) {
  return authSessionStorage.get() ? (
    <Navigate to={ROUTES.dashboard} replace />
  ) : (
    children
  );
}
function RequirePermission({
  permission,
  children,
}: {
  permission: string;
  children: ReactNode;
}) {
  return hasPermission(authSessionStorage.get(), permission) ? (
    children
  ) : (
    <section className="forbidden">
      <p className="eyebrow">Access denied</p>
      <h1>This workspace is not available to your role.</h1>
      <p>Ask a school administrator to review your permissions.</p>
    </section>
  );
}
function SchoolsRoute() {
  const canCreate =
    authSessionStorage.get()?.user.roles.includes("SUPER_ADMIN") ?? false;
  return lazyPage(
    <SchoolListPage canCreate={canCreate} useCases={schoolUseCases} />,
  );
}
function SettingsRoute() {
  const canEdit = hasPermission(
    authSessionStorage.get(),
    "settings.write",
  );
  return lazyPage(
    <SettingsPage canEdit={canEdit} useCases={settingsUseCases} />,
  );
}
function RolesPermissionsRoute() {
  return lazyPage(
    <RolePermissionMatrixPage useCases={rolesPermissionsUseCases} />,
  );
}
function UsersRoute() {
  return lazyPage(<UserManagementPage useCases={userUseCases} />);
}
function AuditRoute() {
  return lazyPage(<AuditLogViewerPage useCases={auditUseCases} />);
}
function DashboardRoute() {
  return lazyPage(
    <ExecutiveDashboardPage useCases={dashboardUseCases} />,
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
                <DashboardRoute />
              </RequirePermission>
            ),
          },
          {
            path: "schools",
            element: (
              <RequirePermission permission="schools.read">
                <SchoolsRoute />
              </RequirePermission>
            ),
          },
          {
            path: "settings",
            element: (
              <RequirePermission permission="settings.read">
                <SettingsRoute />
              </RequirePermission>
            ),
          },
          {
            path: "roles",
            element: (
              <RequirePermission permission="roles.read">
                <RolesPermissionsRoute />
              </RequirePermission>
            ),
          },
          {
            path: "users",
            element: (
              <RequirePermission permission="users.read">
                <UsersRoute />
              </RequirePermission>
            ),
          },
          {
            path: "audit",
            element: (
              <RequirePermission permission="audit.read">
                <AuditRoute />
              </RequirePermission>
            ),
          },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to={ROUTES.dashboard} replace /> },
]);
