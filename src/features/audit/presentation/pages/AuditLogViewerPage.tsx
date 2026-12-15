import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { AuditUseCases } from "../../application/use-cases/auditUseCases";
import type { AuditRecord } from "../../domain/entities/AuditRecord";
import { useAuditLogs } from "../hooks/useAuditLogs";
import { formatDateTime } from "../../../../utility/formatters";
import {
  DataTable,
  InlineError,
  LoadingLine,
  PageHeader,
} from "../../../../components/ui";
import "./AuditLogViewerPage.css";

export function AuditLogViewerPage({
  useCases,
}: {
  useCases: AuditUseCases;
}) {
  const [search, setSearch] = useState("");
  const { data, isLoading, isError } = useAuditLogs(useCases, 1, 50);
  const rows = useMemo(
    () =>
      (data?.items ?? []).filter((row) =>
        `${row.moduleName} ${row.entityName} ${row.actionType}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [data, search],
  );
  const columns = [
    {
      key: "when",
      label: "Timestamp",
      render: (row: AuditRecord) => (
        <span className="audit-time">{formatDateTime(row.createdAt)}</span>
      ),
    },
    {
      key: "action",
      label: "Action",
      render: (row: AuditRecord) => (
        <span className={`action-tag action-${row.actionType.toLowerCase()}`}>
          {row.actionType}
        </span>
      ),
    },
    {
      key: "entity",
      label: "Record",
      render: (row: AuditRecord) => (
        <span className="table-primary">
          <b>{row.entityName}</b>
          <small>#{row.entityId}</small>
        </span>
      ),
    },
    {
      key: "module",
      label: "Module",
      render: (row: AuditRecord) => (
        <span className="muted-cell">{row.moduleName}</span>
      ),
    },
    {
      key: "ip",
      label: "Origin",
      render: (row: AuditRecord) => (
        <span className="muted-cell">{row.ipAddress ?? "-"}</span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Administration / Governance"
        title="Audit trail"
        action={
          <span className="quiet-badge">
            <i /> Append-only log
          </span>
        }
      />
      <section className="data-section">
        <div className="toolbar">
          <div>
            <h2>Administrative events</h2>
            <span>{data?.items.length ?? 0} most recent entries</span>
          </div>
          <label className="search-box">
            <Search size={16} />
            <input
              placeholder="Filter actions or records"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>
        {isLoading && <LoadingLine />}
        {isError && <InlineError message="Audit events could not be loaded." />}
        <DataTable
          columns={columns}
          rows={rows}
          empty="No matching audit events."
        />
      </section>
    </>
  );
}
