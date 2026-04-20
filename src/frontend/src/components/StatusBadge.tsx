import { Badge } from "@/components/ui/badge";
import { DisputeStatus, ParcelStatus, TransferStatus } from "../types";

// ─── Transfer Status Badge ──────────────────────────────────────────────────

interface TransferStatusBadgeProps {
  status: TransferStatus;
  className?: string;
}

const TRANSFER_CONFIG: Record<
  TransferStatus,
  { label: string; className: string }
> = {
  [TransferStatus.Pending]: {
    label: "Pending Review",
    className:
      "bg-primary/10 text-primary border-primary/20 hover:bg-primary/10",
  },
  [TransferStatus.Approved]: {
    label: "Approved",
    className:
      "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100",
  },
  [TransferStatus.Rejected]: {
    label: "Rejected",
    className: "bg-red-100 text-red-800 border-red-200 hover:bg-red-100",
  },
};

export function TransferStatusBadge({
  status,
  className = "",
}: TransferStatusBadgeProps) {
  const config = TRANSFER_CONFIG[status];
  return (
    <Badge
      variant="outline"
      className={`font-medium text-xs ${config.className} ${className}`}
    >
      {config.label}
    </Badge>
  );
}

// ─── Dispute Status Badge ───────────────────────────────────────────────────

interface DisputeStatusBadgeProps {
  status: DisputeStatus;
  className?: string;
}

const DISPUTE_CONFIG: Record<
  DisputeStatus,
  { label: string; className: string }
> = {
  [DisputeStatus.Open]: {
    label: "Open",
    className: "bg-red-100 text-red-800 border-red-200 hover:bg-red-100",
  },
  [DisputeStatus.UnderReview]: {
    label: "Under Review",
    className:
      "bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100",
  },
  [DisputeStatus.Resolved]: {
    label: "Resolved",
    className:
      "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100",
  },
};

export function DisputeStatusBadge({
  status,
  className = "",
}: DisputeStatusBadgeProps) {
  const config = DISPUTE_CONFIG[status];
  return (
    <Badge
      variant="outline"
      className={`font-medium text-xs ${config.className} ${className}`}
    >
      {config.label}
    </Badge>
  );
}

// ─── Parcel Status Badge ────────────────────────────────────────────────────

interface ParcelStatusBadgeProps {
  status: ParcelStatus;
  className?: string;
}

const PARCEL_CONFIG: Record<
  ParcelStatus,
  { label: string; className: string }
> = {
  [ParcelStatus.Active]: {
    label: "Active",
    className:
      "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100",
  },
  [ParcelStatus.UnderTransfer]: {
    label: "Under Transfer",
    className:
      "bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100",
  },
  [ParcelStatus.Disputed]: {
    label: "Disputed",
    className: "bg-red-100 text-red-800 border-red-200 hover:bg-red-100",
  },
  [ParcelStatus.Frozen]: {
    label: "Frozen",
    className: "bg-muted text-muted-foreground border-border hover:bg-muted",
  },
};

export function ParcelStatusBadge({
  status,
  className = "",
}: ParcelStatusBadgeProps) {
  const config = PARCEL_CONFIG[status];
  return (
    <Badge
      variant="outline"
      className={`font-medium text-xs ${config.className} ${className}`}
    >
      {config.label}
    </Badge>
  );
}
