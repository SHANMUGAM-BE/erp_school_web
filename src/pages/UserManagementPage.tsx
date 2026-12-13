import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus, Search, UserRound } from "lucide-react";
import { userSchema, type UserForm } from "../schemas/admin.schema";
import { roleService, userService } from "../services/admin.service";
import { hasPermission } from "../shared/session";
import type { UserRecord } from "../shared/types";
import {
  DataTable,
  Field,
  InlineError,
  LoadingLine,
  PageHeader,
  StatusPill,
} from "../components/ui";
import { Drawer } from "../components/Drawer";

export function UserManagementPage() {
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const client = useQueryClient();
  const {
    data: users = [],
    isLoading,
    isError,
  } = useQuery({ queryKey: ["users"], queryFn: userService.list });
  const { data: roles = [] } = useQuery({
    queryKey: ["roles"],
    queryFn: roleService.list,
  });
  const canEdit = hasPermission("users.write");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      username: "",
      displayName: "",
      email: "",
      mobile: "",
      password: "",
      userType: "STAFF",
      roleId: 0,
    },
  });
  const createMutation = useMutation({
    mutationFn: userService.create,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["users"] });
      setCreating(false);
      reset();
    },
  });
  const statusMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      userService.setStatus(id, active),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["users"] });
    },
  });
  const rows = users.filter((user) =>
    `${user.displayName} ${user.username} ${user.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const columns = [
    {
      key: "name",
      label: "User",
      render: (row: UserRecord) => (
        <div className="table-primary">
          <span className="user-table-mark">
            <UserRound size={16} />
          </span>
          <span>
            <b>{row.displayName}</b>
            <small>{row.username}</small>
          </span>
        </div>
      ),
    },
    {
      key: "contact",
      label: "Contact",
      render: (row: UserRecord) => (
        <span className="muted-cell">
          {row.email}
          <small>{row.mobile || "No mobile"}</small>
        </span>
      ),
    },
    {
      key: "type",
      label: "User type",
      render: (row: UserRecord) => (
        <span className="type-label">{row.userType}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row: UserRecord) => (
        <button
          className="status-action"
          disabled={!canEdit || statusMutation.isPending}
          onClick={() =>
            statusMutation.mutate({ id: row.id, active: !row.isActive })
          }
        >
          <StatusPill active={row.isActive} />
        </button>
      ),
    },
  ];
  return (
    <>
      <PageHeader
        eyebrow="Administration / Identity"
        title="User directory"
        action={
          canEdit ? (
            <button
              className="button button-primary"
              onClick={() => setCreating((value) => !value)}
            >
              <Plus size={16} /> Add user
            </button>
          ) : undefined
        }
      />
      <Drawer
        open={creating}
        title="Add user"
        onClose={() => setCreating(false)}
      >
        <form
          className="form-panel"
          onSubmit={handleSubmit((values) => createMutation.mutate(values))}
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">New account</p>
              <h2>User details</h2>
            </div>
          </div>
          <div className="form-grid">
            <Field label="Display name" error={errors.displayName?.message}>
              <input {...register("displayName")} />
            </Field>
            <Field label="Username" error={errors.username?.message}>
              <input autoComplete="off" {...register("username")} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <input type="email" {...register("email")} />
            </Field>
            <Field label="Mobile" error={errors.mobile?.message}>
              <input inputMode="tel" {...register("mobile")} />
            </Field>
            <Field label="Temporary password" error={errors.password?.message}>
              <input
                type="password"
                autoComplete="new-password"
                {...register("password")}
              />
            </Field>
            <Field label="User type">
              <select {...register("userType")}>
                <option value="STAFF">Staff</option>
                <option value="PARENT">Parent</option>
                <option value="STUDENT">Student</option>
              </select>
            </Field>
            <Field label="Role" error={errors.roleId?.message}>
              <select {...register("roleId", { valueAsNumber: true })}>
                <option value={0}>Select role</option>
                {roles.map((role) => (
                  <option value={role.id} key={role.id}>
                    {role.roleName}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          {createMutation.isError && (
            <InlineError message="Account could not be created. Confirm the username is unique and the role is available." />
          )}
          <div className="form-actions">
            <button
              className="button button-primary"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? "Creating..." : "Create account"}
            </button>
            <button
              type="button"
              className="button button-quiet"
              onClick={() => setCreating(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      </Drawer>
      <section className="data-section">
        <div className="toolbar">
          <div>
            <h2>Accounts</h2>
            <span>{users.length} total</span>
          </div>
          <label className="search-box">
            <Search size={16} />
            <input
              placeholder="Search people"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        {isLoading && <LoadingLine />}
        {isError && <InlineError message="Users could not be loaded." />}
        {statusMutation.isError && (
          <InlineError message="Account status could not be updated." />
        )}
        <DataTable
          columns={columns}
          rows={rows}
          empty="No accounts match this search."
        />
      </section>
    </>
  );
}
