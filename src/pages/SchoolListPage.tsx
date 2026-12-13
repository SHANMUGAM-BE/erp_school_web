import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus, Search } from "lucide-react";
import { schoolFormSchema, type SchoolForm } from "../schemas/admin.schema";
import { schoolService } from "../services/admin.service";
import { getSession } from "../shared/session";
import {
  DataTable,
  Field,
  InlineError,
  LoadingLine,
  PageHeader,
  StatusPill,
} from "../components/ui";
import { Drawer } from "../components/Drawer";
import type { School } from "../shared/types";

export function SchoolListPage() {
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const client = useQueryClient();
  const {
    data = [],
    isLoading,
    isError,
  } = useQuery({ queryKey: ["schools"], queryFn: schoolService.list });
  const canCreate = getSession()?.user.roles.includes("SUPER_ADMIN") ?? false;
  const mutation = useMutation({
    mutationFn: schoolService.create,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["schools"] });
      setCreating(false);
      reset();
    },
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SchoolForm>({
    resolver: zodResolver(schoolFormSchema),
    defaultValues: {
      schoolCode: "",
      name: "",
      address: "",
      phone: "",
      email: "",
      board: "",
      timezone: "Asia/Kolkata",
      currency: "INR",
    },
  });
  const rows = useMemo(
    () =>
      data.filter((school) =>
        `${school.name} ${school.schoolCode}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [data, search],
  );
  const columns = [
    {
      key: "school",
      label: "School",
      render: (row: School) => (
        <div className="table-primary">
          <span className="school-table-mark">
            {row.schoolCode.slice(0, 2)}
          </span>
          <span>
            <b>{row.name}</b>
            <small>{row.schoolCode}</small>
          </span>
        </div>
      ),
    },
    {
      key: "region",
      label: "Board / time zone",
      render: (row: School) => (
        <span className="muted-cell">
          {row.board || "-"} <small>{row.timezone}</small>
        </span>
      ),
    },
    {
      key: "contact",
      label: "Contact",
      render: (row: School) => (
        <span className="muted-cell">{row.email || row.phone || "-"}</span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row: School) => <StatusPill active={row.isActive} />,
    },
  ];
  return (
    <>
      <PageHeader
        eyebrow="Administration / Directory"
        title="Schools"
        action={
          canCreate ? (
            <button
              className="button button-primary"
              onClick={() => setCreating((value) => !value)}
            >
              <Plus size={16} /> Add school
            </button>
          ) : undefined
        }
      />
      <Drawer
        open={creating}
        title="Add school"
        onClose={() => setCreating(false)}
      >
        <form
          className="form-panel school-form"
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">New record</p>
              <h2>School details</h2>
            </div>
          </div>
          <div className="form-grid">
            <Field label="School code" error={errors.schoolCode?.message}>
              <input {...register("schoolCode")} />
            </Field>
            <Field label="School name" error={errors.name?.message}>
              <input {...register("name")} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <input type="email" {...register("email")} />
            </Field>
            <Field label="Phone">
              <input {...register("phone")} />
            </Field>
            <Field label="Board">
              <input {...register("board")} />
            </Field>
            <Field label="Time zone">
              <input {...register("timezone")} />
            </Field>
            <Field label="Currency">
              <input maxLength={3} {...register("currency")} />
            </Field>
            <Field label="Address">
              <input {...register("address")} />
            </Field>
          </div>
          {mutation.isError && (
            <InlineError message="School could not be created. Confirm the school code is unique." />
          )}
          <div className="form-actions">
            <button
              className="button button-primary"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? "Saving..." : "Save school"}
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
            <h2>School directory</h2>
            <span>{data.length} records</span>
          </div>
          <label className="search-box">
            <Search size={16} />
            <input
              placeholder="Search schools"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        {isLoading && <LoadingLine />}
        {isError && (
          <InlineError message="Schools could not be loaded. Check your access and API connection." />
        )}
        <DataTable
          columns={columns}
          rows={rows}
          empty="No schools match this search."
        />
      </section>
    </>
  );
}
