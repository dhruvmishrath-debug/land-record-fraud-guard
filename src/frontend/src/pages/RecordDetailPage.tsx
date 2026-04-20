import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileText,
  History,
  MapPin,
  Shield,
  User,
} from "lucide-react";
import { FraudBadge } from "../components/FraudBadge";
import { Layout } from "../components/Layout";
import { ParcelStatusBadge } from "../components/StatusBadge";
import { useRole } from "../context/RoleContext";
import { useGetLandRecord, useGetOwnershipHistory } from "../hooks/useBackend";
import { FraudRisk, ParcelStatus } from "../types";

function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(val: bigint): string {
  return `₹${Number(val).toLocaleString("en-IN")}`;
}

function maskAadhaar(aadhaar: string): string {
  if (aadhaar.length < 4) return aadhaar;
  return `XXXX-XXXX-${aadhaar.slice(-4)}`;
}

// ─── Fraud Risk Explanation ──────────────────────────────────────────────────

interface FraudRuleItem {
  triggered: boolean;
  label: string;
  detail: string;
}

function FraudExplanation({
  risk,
  rules,
}: {
  risk: FraudRisk;
  rules: FraudRuleItem[];
}) {
  const triggered = rules.filter((r) => r.triggered);
  const passed = rules.filter((r) => !r.triggered);

  const riskStyles: Record<
    FraudRisk,
    { bg: string; icon: string; border: string; text: string }
  > = {
    [FraudRisk.Low]: {
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      icon: "text-emerald-600",
      text: "text-emerald-800",
    },
    [FraudRisk.Medium]: {
      bg: "bg-amber-50",
      border: "border-amber-200",
      icon: "text-amber-600",
      text: "text-amber-800",
    },
    [FraudRisk.High]: {
      bg: "bg-red-50",
      border: "border-red-200",
      icon: "text-red-600",
      text: "text-red-800",
    },
  };

  const s = riskStyles[risk];
  const Icon = risk === FraudRisk.Low ? CheckCircle2 : AlertTriangle;

  return (
    <div
      className={`rounded-lg border ${s.border} ${s.bg} p-4`}
      data-ocid="record_detail.fraud_panel"
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`w-4 h-4 ${s.icon}`} />
        <span className={`text-sm font-semibold ${s.text}`}>
          {risk === FraudRisk.Low
            ? "No Fraud Indicators Detected"
            : risk === FraudRisk.Medium
              ? "Some Fraud Indicators Present"
              : "High Fraud Risk — Review Required"}
        </span>
      </div>

      {triggered.length > 0 && (
        <div className="space-y-2 mb-3">
          {triggered.map((rule) => (
            <div key={rule.label} className="flex gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-destructive mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-foreground">
                  {rule.label}
                </p>
                <p className="text-xs text-muted-foreground">{rule.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {triggered.length > 0 && passed.length > 0 && (
        <Separator className="my-2 opacity-50" />
      )}

      {passed.length > 0 && (
        <div className="space-y-1.5">
          {passed.map((rule) => (
            <div key={rule.label} className="flex gap-2 items-start">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-muted-foreground">{rule.label} — OK</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Detail Field ─────────────────────────────────────────────────────────────

function DetailField({
  label,
  value,
  mono = false,
}: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </dt>
      <dd
        className={`text-sm font-medium text-foreground break-words ${mono ? "font-mono" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────

function DetailSkeleton() {
  return (
    <Layout>
      <div className="space-y-6" data-ocid="record_detail.loading_state">
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-20" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-60 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-44 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </Layout>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function RecordDetailPage() {
  const { id } = useParams({ from: "/records/$id" });
  const parcelId = BigInt(id);
  const { currentUser } = useRole();
  const navigate = useNavigate();

  const { data: parcel, isLoading: parcelLoading } = useGetLandRecord(parcelId);
  const { data: history, isLoading: historyLoading } =
    useGetOwnershipHistory(parcelId);

  if (parcelLoading) return <DetailSkeleton />;

  if (!parcel) {
    return (
      <Layout>
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="record_detail.error_state"
        >
          <div className="w-16 h-16 rounded-full bg-muted/60 flex items-center justify-center mb-4">
            <MapPin className="w-7 h-7 text-muted-foreground/40" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">
            Record Not Found
          </h2>
          <p className="text-sm text-muted-foreground mt-1 mb-4 max-w-sm">
            The land parcel you are looking for does not exist or may have been
            removed.
          </p>
          <Link to="/records">
            <Button size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Records
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  // ── Fraud rules derivation ──
  const historyLength = history?.length ?? 0;
  const recentTransfers = historyLength >= 3;
  // Same officer approving: count unique transferredBy values
  const officerCounts: Record<string, number> = {};
  for (const r of history ?? []) {
    if (r.transferredBy) {
      officerCounts[r.transferredBy] =
        (officerCounts[r.transferredBy] ?? 0) + 1;
    }
  }
  const sameOfficer = Object.values(officerCounts).some((c) => c >= 3);
  const valueNum = Number(parcel.declaredValue);
  const suspiciousValue = valueNum > 0 && valueNum < 5000; // very low declared value
  const shortOwnerName = parcel.currentOwnerName.split(" ").length < 2;

  const fraudRules: FraudRuleItem[] = [
    {
      triggered: recentTransfers,
      label: "Multiple rapid transfers",
      detail: `${historyLength} ownership entries detected — frequent transfers may indicate manipulation.`,
    },
    {
      triggered: sameOfficer,
      label: "Same officer approved multiple transfers",
      detail:
        "One officer appears to have approved 3 or more transfers on this parcel.",
    },
    {
      triggered: suspiciousValue,
      label: "Unusually low declared value",
      detail: `Declared value of ${formatCurrency(parcel.declaredValue)} is below the threshold for parcels of this size.`,
    },
    {
      triggered: shortOwnerName,
      label: "Incomplete owner name",
      detail:
        "Owner name appears incomplete — may indicate data quality issues.",
    },
  ];

  const showTransferButton =
    currentUser.role === "Citizen" && parcel.status === ParcelStatus.Active;

  return (
    <Layout>
      <div className="space-y-6" data-ocid="record_detail.page">
        {/* ── Header ── */}
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 flex-shrink-0 mt-0.5 text-muted-foreground hover:text-foreground"
            onClick={() => navigate({ to: "/records" })}
            data-ocid="record_detail.back_button"
          >
            <ArrowLeft className="w-4 h-4" />
            Records
          </Button>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-display font-bold text-foreground">
                Survey No. {parcel.surveyNumber}
              </h1>
              <ParcelStatusBadge status={parcel.status} />
              <FraudBadge risk={parcel.fraudRisk} />
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              {parcel.village}, {parcel.district}, {parcel.state}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Left Column: Parcel Info + History ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Parcel Details */}
            <Card data-ocid="record_detail.info.card">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  Parcel Details
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5">
                  <DetailField
                    label="Survey Number"
                    value={parcel.surveyNumber}
                    mono
                  />
                  <DetailField label="Village" value={parcel.village} />
                  <DetailField label="District" value={parcel.district} />
                  <DetailField label="State" value={parcel.state} />
                  <DetailField
                    label="Area"
                    value={`${parcel.areaHectares.toFixed(4)} hectares`}
                  />
                  <DetailField
                    label="Declared Value"
                    value={formatCurrency(parcel.declaredValue)}
                    mono
                  />
                  <DetailField
                    label="Created"
                    value={formatTimestamp(parcel.createdAt)}
                  />
                  <DetailField
                    label="Last Updated"
                    value={formatTimestamp(parcel.updatedAt)}
                  />
                </dl>
              </CardContent>
            </Card>

            {/* Ownership History */}
            <Card data-ocid="record_detail.ownership_history.card">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <History className="w-4 h-4 text-primary" />
                  Ownership History
                  {!historyLoading && history && history.length > 0 && (
                    <Badge
                      variant="secondary"
                      className="text-xs ml-auto font-normal"
                    >
                      {history.length}{" "}
                      {history.length === 1 ? "record" : "records"}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {historyLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-20 w-full rounded-lg" />
                    ))}
                  </div>
                ) : !history || history.length === 0 ? (
                  <div
                    className="flex items-center justify-center py-8 text-center"
                    data-ocid="record_detail.ownership_history.empty_state"
                  >
                    <div>
                      <History className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">
                        No ownership history recorded.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border/50">
                          <th className="text-left pb-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            Previous Owner
                          </th>
                          <th className="text-left pb-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide pl-4">
                            Transfer Date
                          </th>
                          <th className="text-left pb-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide pl-4">
                            Approving Officer
                          </th>
                          <th className="text-left pb-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide pl-4">
                            Notes
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {history.map((record, i) => (
                          <tr
                            key={`${record.ownerName}-${record.fromDate.toString()}`}
                            className="hover:bg-muted/20 transition-colors"
                            data-ocid={`record_detail.history.item.${i + 1}`}
                          >
                            <td className="py-3 pr-4">
                              <p className="font-medium text-foreground">
                                {record.ownerName}
                              </p>
                              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                                {maskAadhaar(record.aadhaar)}
                              </p>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-1 text-muted-foreground">
                                <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                                <span className="text-xs">
                                  {formatTimestamp(record.fromDate)}
                                </span>
                              </div>
                              {record.toDate && (
                                <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                                  <ArrowRight className="w-3 h-3 flex-shrink-0" />
                                  <span className="text-xs">
                                    {formatTimestamp(record.toDate)}
                                  </span>
                                </div>
                              )}
                              {!record.toDate && (
                                <Badge
                                  variant="secondary"
                                  className="text-xs mt-1 font-normal h-4 px-1.5"
                                >
                                  Current
                                </Badge>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              {record.transferredBy ? (
                                <div className="flex items-center gap-1.5">
                                  <Shield className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                                  <span className="text-xs font-mono text-foreground">
                                    {record.transferredBy}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-xs text-muted-foreground italic">
                                  Initial registration
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 max-w-[180px]">
                              {record.notes ? (
                                <p className="text-xs text-muted-foreground italic line-clamp-2">
                                  "{record.notes}"
                                </p>
                              ) : (
                                <span className="text-xs text-muted-foreground/50">
                                  —
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* ── Right Column: Owner + Risk + Actions ── */}
          <div className="space-y-4">
            {/* Current Owner */}
            <Card data-ocid="record_detail.owner.card">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Current Owner
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                    Name
                  </p>
                  <p className="text-base font-semibold text-foreground leading-snug">
                    {parcel.currentOwnerName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                    Aadhaar
                  </p>
                  <p className="text-sm font-mono text-foreground">
                    {maskAadhaar(parcel.currentOwnerAadhaar)}
                  </p>
                </div>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5">
                    Fraud Risk
                  </p>
                  <FraudBadge risk={parcel.fraudRisk} />
                </div>
              </CardContent>
            </Card>

            {/* Fraud Explanation */}
            <Card data-ocid="record_detail.fraud_explanation.card">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  Risk Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <FraudExplanation risk={parcel.fraudRisk} rules={fraudRules} />
              </CardContent>
            </Card>

            {/* Actions */}
            <Card data-ocid="record_detail.actions.card">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-2.5">
                {showTransferButton && (
                  <Link to="/transfers/new" className="block">
                    <Button
                      size="sm"
                      className="w-full text-xs justify-start gap-2"
                      data-ocid="record_detail.request_transfer_button"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      Request Ownership Transfer
                    </Button>
                  </Link>
                )}
                {!showTransferButton && currentUser.role === "Citizen" && (
                  <p className="text-xs text-muted-foreground bg-muted/40 rounded px-3 py-2">
                    Transfer is unavailable — parcel status is{" "}
                    <span className="font-medium text-foreground">
                      {parcel.status}
                    </span>
                    .
                  </p>
                )}
                <Link to="/disputes/new" className="block">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs justify-start gap-2"
                    data-ocid="record_detail.file_dispute_button"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    File a Dispute
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
