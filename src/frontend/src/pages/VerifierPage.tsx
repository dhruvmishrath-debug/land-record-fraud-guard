import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Fingerprint,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { FraudBadge } from "../components/FraudBadge";
import { Layout } from "../components/Layout";
import { TransferStatusBadge } from "../components/StatusBadge";
import { useRole } from "../context/RoleContext";
import {
  useListLandRecords,
  useListPendingTransfers,
  useResolveTransfer,
} from "../hooks/useBackend";
import type {
  FraudRisk,
  ResolveTransferInput,
  TransferRequest,
} from "../types";

function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function VerificationIndicator({
  label,
  confirmed,
  icon: Icon,
}: {
  label: string;
  confirmed: boolean;
  icon: React.ElementType;
}) {
  return (
    <div
      className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border ${
        confirmed
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-red-50 text-red-700 border-red-200"
      }`}
    >
      <Icon className="w-3 h-3" />
      <span>{label}</span>
      {confirmed ? (
        <CheckCircle2 className="w-3 h-3" />
      ) : (
        <XCircle className="w-3 h-3" />
      )}
    </div>
  );
}

function TransferCard({
  transfer,
  fraudRisk,
  onResolve,
  isPending,
  officerId,
  index,
}: {
  transfer: TransferRequest;
  fraudRisk: FraudRisk | undefined;
  onResolve: (input: ResolveTransferInput) => void;
  isPending: boolean;
  officerId: string;
  index: number;
}) {
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);

  const aadhaarVerified =
    transfer.fromOwnerAadhaar.length === 12 &&
    transfer.toOwnerAadhaar.length === 12;

  const handleDecision = (approved: boolean) => {
    if (!showNotes) {
      setShowNotes(true);
      setAction(approved ? "approve" : "reject");
      return;
    }
    if (action === "reject" && !notes.trim()) return;
    onResolve({
      transferId: transfer.id,
      approved,
      notes:
        notes.trim() ||
        (approved ? "Approved by verifier" : "Rejected by verifier"),
      verifierId: officerId,
    });
  };

  return (
    <Card
      className="transition-smooth hover:shadow-md"
      data-ocid={`verifier.transfer_card.${index}`}
    >
      <CardContent className="p-5">
        {/* Top row: ID, survey, status, fraud badge */}
        <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="font-mono text-xs font-semibold text-muted-foreground">
              #{transfer.id.toString()}
            </span>
            <span className="text-muted-foreground/40">·</span>
            <span className="font-mono text-sm font-bold text-primary">
              {transfer.surveyNumber}
            </span>
            <TransferStatusBadge status={transfer.status} />
            {fraudRisk !== undefined && <FraudBadge risk={fraudRisk} />}
          </div>
          <p className="text-xs text-muted-foreground whitespace-nowrap">
            Requested: {formatTimestamp(transfer.requestedAt)}
          </p>
        </div>

        {/* Owner grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              From (Seller)
            </p>
            <p className="text-sm font-semibold text-foreground">
              {transfer.fromOwnerName}
            </p>
            <p className="text-xs font-mono text-muted-foreground tracking-widest">
              {transfer.fromOwnerAadhaar.replace(
                /(\d{4})(\d{4})(\d{4})/,
                "$1 $2 $3",
              )}
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              To (Buyer)
            </p>
            <p className="text-sm font-semibold text-foreground">
              {transfer.toOwnerName}
            </p>
            <p className="text-xs font-mono text-muted-foreground tracking-widest">
              {transfer.toOwnerAadhaar.replace(
                /(\d{4})(\d{4})(\d{4})/,
                "$1 $2 $3",
              )}
            </p>
          </div>
        </div>

        {/* Verification indicators */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <VerificationIndicator
            label="Aadhaar Verified"
            confirmed={aadhaarVerified}
            icon={BadgeCheck}
          />
          <VerificationIndicator
            label="Biometric Confirmed"
            confirmed={transfer.biometricConfirmed}
            icon={Fingerprint}
          />
        </div>

        {/* Transfer reason */}
        <p className="text-xs text-muted-foreground mb-4">
          <span className="font-medium text-foreground">Reason:</span>{" "}
          {transfer.transferReason}
        </p>

        {/* Actions */}
        {!showNotes ? (
          <div className="flex gap-2 justify-end pt-3 border-t border-border">
            <Button
              size="sm"
              variant="outline"
              className="text-xs h-8 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-700"
              onClick={() => {
                setShowNotes(true);
                setAction("reject");
              }}
              disabled={isPending}
              data-ocid={`verifier.reject_button.${index}`}
            >
              <XCircle className="w-3.5 h-3.5 mr-1.5" />
              Reject
            </Button>
            <Button
              size="sm"
              className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => handleDecision(true)}
              disabled={isPending}
              data-ocid={`verifier.approve_button.${index}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
              Approve
            </Button>
          </div>
        ) : (
          <div className="mt-3 pt-4 border-t border-border space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                Official Notes
                {action === "reject" && (
                  <span className="text-destructive ml-1">
                    * Required for rejection
                  </span>
                )}
              </Label>
              <Textarea
                placeholder={
                  action === "approve"
                    ? "Optional notes for approval..."
                    : "Reason for rejection (required)..."
                }
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="text-sm resize-none min-h-[72px]"
                rows={3}
                data-ocid={`verifier.notes_input.${index}`}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-8"
                onClick={() => {
                  setShowNotes(false);
                  setNotes("");
                  setAction(null);
                }}
                data-ocid={`verifier.notes_cancel_button.${index}`}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className={`text-xs h-8 ${
                  action === "approve"
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-red-600 hover:bg-red-700 text-white"
                }`}
                onClick={() => handleDecision(action === "approve")}
                disabled={isPending || (action === "reject" && !notes.trim())}
                data-ocid={`verifier.confirm_button.${index}`}
              >
                Confirm {action === "approve" ? "Approval" : "Rejection"}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerifierPage() {
  const { currentUser } = useRole();
  const { data: pendingTransfers, isLoading } = useListPendingTransfers();
  const { data: parcels } = useListLandRecords();
  const { mutateAsync: resolveTransfer, isPending } = useResolveTransfer();
  const [officerId, setOfficerId] = useState(currentUser.officerId ?? "");

  // Build fraud risk map: surveyNumber → fraudRisk
  const fraudMap = useMemo(() => {
    const map = new Map<string, FraudRisk>();
    for (const p of parcels ?? []) {
      map.set(p.surveyNumber, p.fraudRisk);
    }
    return map;
  }, [parcels]);

  if (currentUser.role === "Citizen") {
    return (
      <Layout>
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="verifier.access_denied"
        >
          <AlertCircle className="w-12 h-12 text-muted-foreground/30 mb-3" />
          <h2 className="text-lg font-semibold text-foreground">
            Access Restricted
          </h2>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            This panel is available to Verifiers and Admins only.
          </p>
          <Link to="/">
            <Button size="sm">Go to Dashboard</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const handleResolve = async (input: ResolveTransferInput) => {
    try {
      await resolveTransfer(input);
      toast.success(
        input.approved ? "Transfer approved successfully" : "Transfer rejected",
      );
    } catch {
      toast.error("Failed to process transfer");
    }
  };

  return (
    <Layout>
      <div className="space-y-6" data-ocid="verifier.page">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-primary" />
            Verifier Panel
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Review and approve pending land transfer requests
          </p>
        </div>

        {/* Officer ID + Stats */}
        <Card data-ocid="verifier.officer_panel.card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              Verifier Identity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-4 flex-wrap">
              <div className="flex-1 min-w-[200px] space-y-1.5">
                <Label htmlFor="officerId" className="text-xs font-medium">
                  Officer ID *
                </Label>
                <Input
                  id="officerId"
                  placeholder="e.g. OFF-001"
                  value={officerId}
                  onChange={(e) => setOfficerId(e.target.value)}
                  className="h-9 text-sm font-mono"
                  data-ocid="verifier.officer_id.input"
                />
                <p className="text-xs text-muted-foreground">
                  Your officer ID will be recorded with every approval or
                  rejection
                </p>
              </div>
              <div className="flex items-center gap-6 p-3 bg-muted/40 rounded-lg border border-border">
                <div className="text-center">
                  <p className="text-2xl font-display font-bold text-foreground">
                    {isLoading ? "—" : (pendingTransfers?.length ?? 0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
                <div className="w-px h-10 bg-border" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {currentUser.name}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {currentUser.role}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Transfers */}
        {isLoading ? (
          <div className="space-y-4" data-ocid="verifier.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full rounded-lg" />
            ))}
          </div>
        ) : !pendingTransfers || pendingTransfers.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-20 text-center bg-card rounded-lg border border-border"
            data-ocid="verifier.empty_state"
          >
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-3" />
            <h2 className="text-lg font-semibold text-foreground">
              All Clear!
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              No pending transfer requests to review.
            </p>
          </div>
        ) : (
          <div className="space-y-4" data-ocid="verifier.transfers.list">
            {pendingTransfers.map((t, i) => (
              <TransferCard
                key={t.id.toString()}
                transfer={t}
                fraudRisk={fraudMap.get(t.surveyNumber)}
                onResolve={handleResolve}
                isPending={isPending}
                officerId={officerId || currentUser.officerId || "ADM-001"}
                index={i + 1}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
