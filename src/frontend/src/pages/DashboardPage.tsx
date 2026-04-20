import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  CalendarDays,
  CheckCircle2,
  FileText,
  MessageSquareWarning,
  ShieldAlert,
  UserCircle2,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FraudBadge } from "../components/FraudBadge";
import { Layout } from "../components/Layout";
import { TransferStatusBadge } from "../components/StatusBadge";
import { useRole } from "../context/RoleContext";
import {
  useGovernanceStats,
  useListLandRecords,
  useListPendingTransfers,
  useRecentActivity,
} from "../hooks/useBackend";
import { AuditAction, FraudRisk } from "../types";
import type { AuditLog } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  const date = new Date(ms);
  const now = Date.now();
  const diff = now - ms;
  if (diff < 60_000) return "Just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatCurrentDate(): string {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const ACTION_ICON_MAP: Partial<
  Record<AuditAction, React.ComponentType<{ className?: string }>>
> = {
  [AuditAction.TransferApproved]: CheckCircle2,
  [AuditAction.TransferRejected]: XCircle,
  [AuditAction.TransferRequested]: ArrowLeftRight,
  [AuditAction.DisputeFiled]: AlertTriangle,
  [AuditAction.LandRecordCreated]: FileText,
  [AuditAction.LandRecordUpdated]: FileText,
  [AuditAction.FraudFlagUpdated]: ShieldAlert,
};

const ACTION_COLOR_MAP: Partial<Record<AuditAction, string>> = {
  [AuditAction.TransferApproved]: "bg-emerald-100 text-emerald-700",
  [AuditAction.TransferRejected]: "bg-red-100 text-red-700",
  [AuditAction.TransferRequested]: "bg-primary/10 text-primary",
  [AuditAction.DisputeFiled]: "bg-amber-100 text-amber-700",
  [AuditAction.FraudFlagUpdated]: "bg-red-100 text-red-700",
};

function ActivityIcon({ log }: { log: AuditLog }) {
  const Icon = ACTION_ICON_MAP[log.action] ?? Activity;
  const color =
    ACTION_COLOR_MAP[log.action] ?? "bg-muted text-muted-foreground";
  return (
    <div
      className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${color}`}
    >
      <Icon className="w-3.5 h-3.5" />
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  loading?: boolean;
  href?: string;
  accent?: boolean;
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg,
  iconColor,
  loading,
  href,
  accent,
}: StatCardProps) {
  return (
    <Card
      className={`relative overflow-hidden ${accent ? "card-accent-top" : ""}`}
    >
      <CardContent className="pt-5 pb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider truncate">
              {title}
            </p>
            {loading ? (
              <Skeleton className="h-9 w-20 mt-1.5 mb-1" />
            ) : (
              <p className="text-3xl font-display font-bold text-foreground mt-1">
                {value}
              </p>
            )}
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
            )}
          </div>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}
          >
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
        </div>
        {href && (
          <Link
            to={href}
            className="text-xs text-primary font-medium hover:underline mt-3 inline-block"
            data-ocid={`dashboard.stat_link.${href.replace("/", "")}`}
          >
            View details →
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Fraud Risk Chart ─────────────────────────────────────────────────────────

const CHART_COLORS = {
  [FraudRisk.Low]: "#22c55e",
  [FraudRisk.Medium]: "#f59e0b",
  [FraudRisk.High]: "#ef4444",
};

interface FraudChartBarProps {
  fraudCounts: { name: string; count: number; risk: FraudRisk }[];
  loading: boolean;
}

function FraudRiskChart({ fraudCounts, loading }: FraudChartBarProps) {
  return (
    <Card data-ocid="dashboard.fraud_chart.card">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">
          Fraud Risk Distribution
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Land parcels by risk level
        </p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-36 w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={144}>
            <BarChart
              data={fraudCounts}
              margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
            >
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "currentColor" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 10, fill: "currentColor" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 12,
                  borderRadius: 8,
                  border: "1px solid hsl(var(--border))",
                  background: "hsl(var(--card))",
                  color: "hsl(var(--card-foreground))",
                }}
                cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={52}>
                {fraudCounts.map((entry) => (
                  <Cell
                    key={entry.risk}
                    fill={CHART_COLORS[entry.risk]}
                    fillOpacity={0.88}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { currentUser } = useRole();
  const { data: stats, isLoading: statsLoading } = useGovernanceStats();
  const { data: activity, isLoading: activityLoading } = useRecentActivity(10n);
  const { data: pendingTransfers, isLoading: pendingLoading } =
    useListPendingTransfers();
  const { data: allRecords, isLoading: recordsLoading } = useListLandRecords();

  // Compute fraud risk counts from real data
  const fraudCounts = [
    {
      name: "Low",
      risk: FraudRisk.Low,
      count:
        allRecords?.filter((r) => r.fraudRisk === FraudRisk.Low).length ?? 0,
    },
    {
      name: "Medium",
      risk: FraudRisk.Medium,
      count:
        allRecords?.filter((r) => r.fraudRisk === FraudRisk.Medium).length ?? 0,
    },
    {
      name: "High",
      risk: FraudRisk.High,
      count:
        allRecords?.filter((r) => r.fraudRisk === FraudRisk.High).length ?? 0,
    },
  ];

  // Flagged records (High + Medium) from real data
  const flaggedRecords =
    allRecords
      ?.filter(
        (r) =>
          r.fraudRisk === FraudRisk.High || r.fraudRisk === FraudRisk.Medium,
      )
      .slice(0, 5) ?? [];

  const roleBadgeColor: Record<string, string> = {
    Admin: "bg-primary/10 text-primary border-primary/20",
    Verifier: "bg-amber-100 text-amber-800 border-amber-200",
    Citizen: "bg-muted text-muted-foreground border-border",
  };

  return (
    <Layout>
      <div className="space-y-6" data-ocid="dashboard.page">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Dashboard Overview
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <CalendarDays className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {formatCurrentDate()}
              </span>
            </div>
          </div>
          <div
            className="flex items-center gap-2"
            data-ocid="dashboard.role_indicator"
          >
            <UserCircle2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground font-medium">
              {currentUser.name}
            </span>
            <Badge
              variant="outline"
              className={`text-xs font-semibold ${roleBadgeColor[currentUser.role] ?? ""}`}
            >
              {currentUser.role}
            </Badge>
          </div>
        </div>

        {/* Summary Stats Grid */}
        <div
          className="grid grid-cols-2 xl:grid-cols-5 gap-4"
          data-ocid="dashboard.stats"
        >
          <StatCard
            title="Total Land Records"
            value={
              statsLoading
                ? "—"
                : Number(stats?.totalRecords ?? 0).toLocaleString("en-IN")
            }
            subtitle="All active parcels"
            icon={FileText}
            iconBg="bg-blue-100"
            iconColor="text-blue-700"
            loading={statsLoading}
            href="/records"
          />
          <StatCard
            title="Pending Transfers"
            value={statsLoading ? "—" : Number(stats?.pendingTransfers ?? 0)}
            subtitle="Awaiting approval"
            icon={ArrowLeftRight}
            iconBg="bg-amber-100"
            iconColor="text-amber-700"
            accent
            loading={statsLoading}
            href="/transfers"
          />
          <StatCard
            title="Flagged Records"
            value={statsLoading ? "—" : Number(stats?.flaggedRecords ?? 0)}
            subtitle="High / Medium risk"
            icon={ShieldAlert}
            iconBg="bg-red-100"
            iconColor="text-red-700"
            accent
            loading={statsLoading}
          />
          <StatCard
            title="Open Disputes"
            value={statsLoading ? "—" : Number(stats?.openDisputes ?? 0)}
            subtitle={`of ${Number(stats?.totalDisputes ?? 0)} total`}
            icon={MessageSquareWarning}
            iconBg="bg-orange-100"
            iconColor="text-orange-700"
            loading={statsLoading}
            href="/disputes"
          />
          <StatCard
            title="Recent Activity"
            value={statsLoading ? "—" : Number(stats?.totalTransfers ?? 0)}
            subtitle="Total transfers"
            icon={Activity}
            iconBg="bg-muted"
            iconColor="text-muted-foreground"
            loading={statsLoading}
          />
        </div>

        {/* Quick Actions */}
        <div
          className="flex flex-wrap gap-3"
          data-ocid="dashboard.quick_actions"
        >
          <Link to="/records">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              data-ocid="dashboard.view_records_button"
            >
              <FileText className="w-3.5 h-3.5" />
              View All Records
            </Button>
          </Link>
          <Link to="/transfers">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              data-ocid="dashboard.review_transfers_button"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Review Pending Transfers
            </Button>
          </Link>
          <Link to="/disputes">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              data-ocid="dashboard.review_disputes_button"
            >
              <MessageSquareWarning className="w-3.5 h-3.5" />
              Review Disputes
            </Button>
          </Link>
          {currentUser.role === "Verifier" || currentUser.role === "Admin" ? (
            <Link to="/verifier">
              <Button
                size="sm"
                className="gap-2"
                data-ocid="dashboard.verifier_panel_button"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verifier Panel
              </Button>
            </Link>
          ) : null}
        </div>

        {/* Content Grid: Pending Transfers + Fraud Chart */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Pending Transfers Table */}
          <Card
            className="xl:col-span-2"
            data-ocid="dashboard.pending_transfers.card"
          >
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">
                  Pending Land Transfers
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Awaiting verifier approval
                </p>
              </div>
              <Link to="/transfers">
                <Button variant="outline" size="sm" className="text-xs h-7">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {pendingLoading ? (
                <div className="space-y-2 p-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : !pendingTransfers || pendingTransfers.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center py-10 text-center"
                  data-ocid="dashboard.pending_transfers.empty_state"
                >
                  <CheckCircle2 className="w-8 h-8 text-muted-foreground/40 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No pending transfers
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left px-4 py-2 font-semibold text-muted-foreground">
                          Survey No.
                        </th>
                        <th className="text-left px-4 py-2 font-semibold text-muted-foreground">
                          From Owner
                        </th>
                        <th className="text-left px-4 py-2 font-semibold text-muted-foreground">
                          To Owner
                        </th>
                        <th className="text-left px-4 py-2 font-semibold text-muted-foreground">
                          Status
                        </th>
                        <th className="text-left px-4 py-2 font-semibold text-muted-foreground">
                          Requested
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingTransfers.slice(0, 5).map((t, i) => (
                        <tr
                          key={t.id.toString()}
                          className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                          data-ocid={`dashboard.pending_transfers.item.${i + 1}`}
                        >
                          <td className="px-4 py-2.5 font-mono text-foreground/80">
                            {t.surveyNumber}
                          </td>
                          <td className="px-4 py-2.5 text-foreground">
                            {t.fromOwnerName}
                          </td>
                          <td className="px-4 py-2.5 text-foreground">
                            {t.toOwnerName}
                          </td>
                          <td className="px-4 py-2.5">
                            <TransferStatusBadge status={t.status} />
                          </td>
                          <td className="px-4 py-2.5 text-muted-foreground">
                            {formatTimestamp(t.requestedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Fraud Risk Chart */}
          <FraudRiskChart fraudCounts={fraudCounts} loading={recordsLoading} />
        </div>

        {/* Flagged Records + Recent Activity */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Flagged Records */}
          <Card
            className="card-accent-top"
            data-ocid="dashboard.flagged_records.card"
          >
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-accent" />
                  Fraud Alerts
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  High &amp; Medium risk land parcels
                </p>
              </div>
              <Link to="/records">
                <Button variant="outline" size="sm" className="text-xs h-7">
                  View Records
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {recordsLoading ? (
                <div className="space-y-2 p-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : flaggedRecords.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center py-10 text-center"
                  data-ocid="dashboard.flagged_records.empty_state"
                >
                  <ShieldAlert className="w-8 h-8 text-muted-foreground/30 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No flagged records
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left px-4 py-2 font-semibold text-muted-foreground">
                          Survey No.
                        </th>
                        <th className="text-left px-4 py-2 font-semibold text-muted-foreground">
                          Owner
                        </th>
                        <th className="text-left px-4 py-2 font-semibold text-muted-foreground">
                          Village
                        </th>
                        <th className="text-left px-4 py-2 font-semibold text-muted-foreground">
                          Risk
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {flaggedRecords.map((p, i) => (
                        <tr
                          key={p.id.toString()}
                          className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                          data-ocid={`dashboard.flagged_records.item.${i + 1}`}
                        >
                          <td className="px-4 py-2.5 font-mono font-medium text-foreground">
                            {p.surveyNumber}
                          </td>
                          <td className="px-4 py-2.5 text-foreground/80 truncate max-w-[120px]">
                            {p.currentOwnerName}
                          </td>
                          <td className="px-4 py-2.5 text-foreground/70">
                            {p.village}, {p.district}
                          </td>
                          <td className="px-4 py-2.5">
                            <FraudBadge risk={p.fraudRisk} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity Feed */}
          <Card data-ocid="dashboard.recent_activity.card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Recent Activity
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Latest system events across all modules
              </p>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {activityLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="w-7 h-7 rounded-full flex-shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3.5 w-full" />
                        <Skeleton className="h-3 w-2/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : !activity || activity.length === 0 ? (
                <div
                  className="flex items-center justify-center py-8 text-center"
                  data-ocid="dashboard.recent_activity.empty_state"
                >
                  <p className="text-sm text-muted-foreground">
                    No activity recorded yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {activity.slice(0, 8).map((log, i) => (
                    <div
                      key={log.id.toString()}
                      className="flex items-start gap-3 py-2.5 border-b border-border/50 last:border-0"
                      data-ocid={`dashboard.activity.item.${i + 1}`}
                    >
                      <ActivityIcon log={log} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground leading-snug truncate">
                          {log.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          <span className="font-medium">{log.actorId}</span>
                          {" · "}
                          {log.entityType} #{log.entityId.toString()}
                          {" · "}
                          {formatTimestamp(log.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
