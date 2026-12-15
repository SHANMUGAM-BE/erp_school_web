import {
  Activity,
  ArrowUpRight,
  Building2,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { DashboardUseCases } from "../../application/use-cases/dashboardUseCases";
import { useDashboardSummary } from "../hooks/useDashboardSummary";
import { PageHeader, LoadingLine, InlineError } from "../../../../components/ui";
import "./ExecutiveDashboardPage.css";

export function ExecutiveDashboardPage({
  useCases,
}: {
  useCases: DashboardUseCases;
}) {
  const { data, isLoading, isError } = useDashboardSummary(useCases);
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const metrics = [
    {
      label: "Directory users",
      value: data?.totalUsers,
      note: "Across this school",
      icon: Users,
      tone: "pink",
    },
    {
      label: "Active accounts",
      value: data?.activeUsers,
      note: "Enabled for sign-in",
      icon: Activity,
      tone: "violet",
    },
    {
      label: "Available roles",
      value: data?.availableRoles,
      note: "System and school roles",
      icon: ShieldCheck,
      tone: "pink",
    },
    {
      label: "Audit events",
      value: data?.auditEventsLast30Days,
      note: "Last 30 days",
      icon: Building2,
      tone: "violet",
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={today}
        title="Good morning"
        action={
          <span className="period-chip">
            Core foundation <ArrowUpRight size={14} />
          </span>
        }
      />
      <section className="welcome-strip">
        <div>
          <p className="eyebrow">Operations snapshot</p>
          <h2>Your school, at a glance.</h2>
          <p>Identity, access, and administration are gathered here.</p>
        </div>
        <div className="welcome-mark">
          <span>NS</span>
          <small>
            Northstar
            <br />
            Academy
          </small>
        </div>
      </section>
      <section className="metrics-grid" aria-label="School metrics">
        {metrics.map(({ label, value, note, icon: Icon, tone }) => (
          <article className="metric" key={label}>
            <div className={`metric-icon ${tone}`}>
              <Icon size={18} />
            </div>
            <div className="metric-label">{label}</div>
            <strong>{isLoading ? "-" : (value ?? 0).toLocaleString()}</strong>
            <small>{note}</small>
          </article>
        ))}
      </section>
      {isError && (
        <InlineError message="Dashboard metrics could not be loaded. Check the API connection." />
      )}
      {isLoading && <LoadingLine />}
      <section className="dashboard-lower">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Today</p>
            <h2>System overview</h2>
          </div>
          <span className="quiet-badge">
            <i /> Connected
          </span>
        </div>
        <div className="overview-row">
          <div className="overview-icon">
            <ShieldCheck size={19} />
          </div>
          <div>
            <b>Access controls</b>
            <span>Role and permission policies are active.</span>
          </div>
          <span className="overview-state">Monitoring</span>
        </div>
        <div className="overview-row">
          <div className="overview-icon">
            <Activity size={19} />
          </div>
          <div>
            <b>Audit trail</b>
            <span>Administrative changes are recorded.</span>
          </div>
          <span className="overview-state">Recording</span>
        </div>
      </section>
    </>
  );
}
