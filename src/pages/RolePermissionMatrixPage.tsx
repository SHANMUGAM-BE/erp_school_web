import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Save } from "lucide-react";
import { roleService } from "../services/admin.service";
import { CORE_PERMISSIONS } from "../shared/constants";
import type { Role } from "../shared/types";
import {
  InlineError,
  LoadingLine,
  PageHeader,
  StatusPill,
} from "../components/ui";

type Permission = {
  id: number;
  permissionCode: string;
  permissionName: string;
};
function parsePermissions(json?: string): Permission[] {
  try {
    return JSON.parse(json ?? "[]") as Permission[];
  } catch {
    return [];
  }
}

export function RolePermissionMatrixPage() {
  const client = useQueryClient();
  const {
    data: roles = [],
    isLoading,
    isError,
  } = useQuery({ queryKey: ["roles"], queryFn: roleService.list });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [checked, setChecked] = useState<number[]>([]);
  const [roleCode, setRoleCode] = useState("");
  const [roleName, setRoleName] = useState("");
  const selected = roles.find((role) => role.id === selectedId) ?? roles[0];
  useEffect(() => {
    if (selected)
      setChecked(
        parsePermissions(selected.permissionsJson).map(
          (permission) => permission.id,
        ),
      );
  }, [selected?.id, roles]);
  const permissionCatalog = useMemo(
    () =>
      parsePermissions(
        roles.find((role) => role.roleCode === "SUPER_ADMIN")?.permissionsJson,
      ),
    [roles],
  );
  const mutation = useMutation({
    mutationFn: ({ id, ids }: { id: number; ids: number[] }) =>
      roleService.setPermissions(id, ids),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["roles"] });
    },
  });
  const createMutation = useMutation({
    mutationFn: () =>
      roleService.create(roleCode.trim().toUpperCase(), roleName.trim()),
    onSuccess: async (role) => {
      setRoleCode("");
      setRoleName("");
      setSelectedId(role.id);
      await client.invalidateQueries({ queryKey: ["roles"] });
    },
  });
  const selectRole = (role: Role) => {
    setSelectedId(role.id);
    setChecked(
      parsePermissions(role.permissionsJson).map((permission) => permission.id),
    );
  };
  const visibleCatalog = CORE_PERMISSIONS.map((item) => ({
    ...item,
    permission: permissionCatalog.find(
      (permission) => permission.permissionCode === item.code,
    ),
  })).filter((item) => item.permission);
  return (
    <>
      <PageHeader
        eyebrow="Administration / Access control"
        title="Roles & permissions"
        action={
          selected && !selected.isSystem ? (
            <button
              className="button button-primary"
              onClick={() => mutation.mutate({ id: selected.id, ids: checked })}
              disabled={mutation.isPending}
            >
              <Save size={16} /> Save policy
            </button>
          ) : undefined
        }
      />
      <section className="role-layout">
        <aside className="role-list">
          <div className="toolbar">
            <div>
              <h2>Role directory</h2>
              <span>{roles.length} roles</span>
            </div>
          </div>
          {isLoading && <LoadingLine />}
          {roles.map((role) => (
            <button
              className={`role-item ${selected?.id === role.id ? "selected" : ""}`}
              key={role.id}
              onClick={() => selectRole(role)}
            >
              <span className="role-symbol">{role.roleCode.slice(0, 1)}</span>
              <span>
                <b>{role.roleName}</b>
                <small>{role.roleCode}</small>
              </span>
              <StatusPill active={role.isActive} />
            </button>
          ))}
          <form
            className="role-create"
            onSubmit={(event) => {
              event.preventDefault();
              createMutation.mutate();
            }}
          >
            <p className="eyebrow">Create school role</p>
            <input
              aria-label="Role code"
              placeholder="ROLE_CODE"
              value={roleCode}
              onChange={(event) => setRoleCode(event.target.value)}
              required
              minLength={2}
            />
            <input
              aria-label="Role name"
              placeholder="Role name"
              value={roleName}
              onChange={(event) => setRoleName(event.target.value)}
              required
              minLength={2}
            />
            <button
              className="button button-quiet"
              disabled={createMutation.isPending}
            >
              <Plus size={15} /> Add role
            </button>
          </form>
        </aside>
        <div className="permission-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Permission policy</p>
              <h2>{selected?.roleName ?? "Select a role"}</h2>
            </div>
            {selected?.isSystem && (
              <span className="system-badge">System role - read only</span>
            )}
          </div>
          {isError && (
            <InlineError message="Role policies could not be loaded." />
          )}
          {mutation.isError && <InlineError message="Policy update failed." />}
          {createMutation.isError && (
            <InlineError message="Role could not be created. Role codes must be unique." />
          )}
          {selected?.isSystem ? (
            <p className="readonly-note">
              System policies are protected from modification.
            </p>
          ) : (
            <div className="permission-list">
              {visibleCatalog.map(({ code, label, permission }) => (
                <label className="permission-row" key={code}>
                  <span>
                    <b>{label}</b>
                    <small>{code}</small>
                  </span>
                  <input
                    type="checkbox"
                    checked={checked.includes(permission!.id)}
                    onChange={(event) =>
                      setChecked((items) =>
                        event.target.checked
                          ? [...items, permission!.id]
                          : items.filter((id) => id !== permission!.id),
                      )
                    }
                  />
                  <span className="check-mark">
                    <Check size={14} />
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
