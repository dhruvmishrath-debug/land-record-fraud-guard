import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  ChevronRight,
  FileQuestion,
  MessageSquare,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { DisputeStatusBadge } from "../components/StatusBadge";
import { useRole } from "../context/RoleContext";
import { useListDisputes, useUpdateDisputeStatus } from "../hooks/useBackend";
import type { Dispute, UpdateDisputeInput } from "../types";
import { DisputeStatus, DisputeType } from "../types";

const DISPUTE_TYPE_LABELS: Record<DisputeType, string> = {
  [DisputeType.BoundaryDispute]: "Boundary Dispute",
  [DisputeType.OwnershipClaim]: "Ownership Claim",
  [DisputeType.FraudSuspicion]: "Fraud Suspicion",
  [DisputeType.DocumentForgery]: "Document Forgery",
  [DisputeType.Other]: "Other",
};

function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── Update Status Modal ──────────────────────────────────────────────────────

interface UpdateStatusModalProps {
  dispute: Dispute;
  open: boolean;
  onClose: () => void;
}

function UpdateStatusModal({ dispute, open, onClose }: UpdateStatusModalProps) {
  const { currentUser } = useRole();
  const { mutateAsync: updateStatus, isPending } = useUpdateDisputeStatus();
  const [newStatus, setNewStatus] = useState<DisputeStatus>(dispute.status);
  const [notes, setNotes] = useState(dispute.resolutionNotes || "");
  const [notesError, setNotesError] = useState("");

  const handleSave = async () => {
    if (!notes.trim()) {
      setNotesError("Resolution notes are required");
      return;
    }
    setNotesError("");

    const input: UpdateDisputeInput = {
      disputeId: dispute.id,
      status: newStatus,
      resolutionNotes: notes,
      assignedOfficerId: currentUser.officerId,
    };

    try {
      await updateStatus(input);
      toast.success("Dispute status updated successfully");
      onClose();
    } catch {
      toast.error("Failed to update status. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-md"
        data-ocid="disputes.update_status.dialog"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="w-4 h-4 text-primary" />
            Update Dispute Status
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Dispute summary */}
          <div className="rounded-lg bg-muted/40 p-3 text-sm space-y-1">
            <div className="flex gap-2">
              <span className="text-muted-foreground w-24 shrink-0">
                Survey No.
              </span>
              <span className="font-mono font-medium text-primary">
                {dispute.surveyNumber}
              </span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground w-24 shrink-0">
                Filed by
              </span>
              <span className="font-medium">{dispute.filerName}</span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground w-24 shrink-0">Type</span>
              <span>{DISPUTE_TYPE_LABELS[dispute.disputeType]}</span>
            </div>
          </div>

          {/* Status selector */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">New Status</Label>
            <Select
              value={newStatus}
              onValueChange={(v) => setNewStatus(v as DisputeStatus)}
            >
              <SelectTrigger
                className="h-9 text-sm"
                data-ocid="disputes.update_status.status.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={DisputeStatus.Open}>Open</SelectItem>
                <SelectItem value={DisputeStatus.UnderReview}>
                  Under Review
                </SelectItem>
                <SelectItem value={DisputeStatus.Resolved}>Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Resolution notes */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              Resolution Notes <span className="text-destructive">*</span>
            </Label>
            <Textarea
              placeholder="Add official notes or findings about this dispute..."
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (e.target.value.trim()) setNotesError("");
              }}
              rows={4}
              className="text-sm resize-none"
              data-ocid="disputes.update_status.notes.textarea"
            />
            {notesError && (
              <p
                className="text-xs text-destructive"
                data-ocid="disputes.update_status.notes.field_error"
              >
                {notesError}
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            data-ocid="disputes.update_status.cancel_button"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={isPending}
            onClick={handleSave}
            data-ocid="disputes.update_status.confirm_button"
          >
            {isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Dispute Row with Expandable Detail ────────────────────────────────────────

interface DisputeRowProps {
  dispute: Dispute;
  index: number;
  canUpdateStatus: boolean;
  onUpdateClick: (d: Dispute) => void;
}

function DisputeRow({
  dispute,
  index,
  canUpdateStatus,
  onUpdateClick,
}: DisputeRowProps) {
  const [expanded, setExpanded] = useState(false);
  const canExpand = dispute.description || dispute.resolutionNotes;

  return (
    <>
      <tr
        className="border-b border-border/50 hover:bg-muted/20 transition-colors cursor-pointer"
        onClick={() => canExpand && setExpanded((e) => !e)}
        onKeyDown={(e) =>
          e.key === "Enter" && canExpand && setExpanded((prev) => !prev)
        }
        tabIndex={canExpand ? 0 : undefined}
        data-ocid={`disputes.item.${index}`}
      >
        <td className="px-4 py-3">
          {canExpand ? (
            expanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
            )
          ) : (
            <span className="w-3.5" />
          )}
        </td>
        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
          #{dispute.id.toString()}
        </td>
        <td className="px-4 py-3 font-mono text-xs font-medium text-primary">
          {dispute.surveyNumber}
        </td>
        <td className="px-4 py-3 text-sm text-foreground">
          {dispute.filerName}
        </td>
        <td className="px-4 py-3 text-xs text-muted-foreground">
          {DISPUTE_TYPE_LABELS[dispute.disputeType]}
        </td>
        <td className="px-4 py-3 text-xs text-muted-foreground">
          {formatTimestamp(dispute.filedAt)}
        </td>
        <td className="px-4 py-3">
          <DisputeStatusBadge status={dispute.status} />
        </td>
        <td className="px-4 py-3">
          {canUpdateStatus && dispute.status !== DisputeStatus.Resolved && (
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs gap-1.5 transition-smooth"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateClick(dispute);
              }}
              data-ocid={`disputes.update_status_button.${index}`}
            >
              <ShieldCheck className="w-3 h-3" />
              Update Status
            </Button>
          )}
        </td>
      </tr>

      {/* Expanded Detail Row */}
      {expanded && (
        <tr className="bg-muted/10 border-b border-border/50">
          <td colSpan={8} className="px-6 py-4">
            <div className="space-y-3 max-w-2xl">
              {dispute.description && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <MessageSquare className="w-3 h-3" />
                    Description
                  </p>
                  <p className="text-sm text-foreground leading-relaxed bg-card border border-border/50 rounded-md p-3">
                    {dispute.description}
                  </p>
                </div>
              )}
              {dispute.resolutionNotes && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <ShieldCheck className="w-3 h-3" />
                    Official Notes
                  </p>
                  <p className="text-sm text-foreground leading-relaxed bg-card border border-border/50 rounded-md p-3">
                    {dispute.resolutionNotes}
                  </p>
                </div>
              )}
              <div className="flex gap-6 text-xs text-muted-foreground">
                <span>
                  Filed:{" "}
                  <span className="text-foreground">
                    {formatTimestamp(dispute.filedAt)}
                  </span>
                </span>
                {dispute.updatedAt !== dispute.filedAt && (
                  <span>
                    Updated:{" "}
                    <span className="text-foreground">
                      {formatTimestamp(dispute.updatedAt)}
                    </span>
                  </span>
                )}
                {dispute.assignedOfficerId && (
                  <span>
                    Assigned Officer:{" "}
                    <span className="font-mono text-foreground">
                      {dispute.assignedOfficerId}
                    </span>
                  </span>
                )}
                <span>
                  Contact:{" "}
                  <span className="text-foreground">
                    {dispute.filerContact}
                  </span>
                </span>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function DisputesPage() {
  const [filter, setFilter] = useState<DisputeStatus | "All">("All");
  const [updateTarget, setUpdateTarget] = useState<Dispute | null>(null);
  const { data: disputes, isLoading } = useListDisputes();
  const { currentUser } = useRole();

  const canUpdateStatus =
    currentUser.role === "Verifier" || currentUser.role === "Admin";

  const filtered =
    filter === "All"
      ? (disputes ?? [])
      : (disputes ?? []).filter((d) => d.status === filter);

  const filterTabs: { label: string; value: DisputeStatus | "All" }[] = [
    { label: "All", value: "All" },
    { label: "Open", value: DisputeStatus.Open },
    { label: "Under Review", value: DisputeStatus.UnderReview },
    { label: "Resolved", value: DisputeStatus.Resolved },
  ];

  return (
    <Layout>
      <div className="space-y-6" data-ocid="disputes.page">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Disputes
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Land record disputes raised by citizens
            </p>
          </div>
          <Link to="/disputes/new">
            <Button
              size="sm"
              className="gap-2 transition-smooth"
              data-ocid="disputes.file_dispute_button"
            >
              <Plus className="w-4 h-4" />
              File Dispute
            </Button>
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 flex-wrap" data-ocid="disputes.filter_tabs">
          {filterTabs.map((tab) => (
            <Button
              key={tab.value}
              variant={filter === tab.value ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(tab.value)}
              className="text-xs h-8 transition-smooth"
              data-ocid={`disputes.filter.${tab.value === "All" ? "all" : tab.value.toLowerCase().replace(/\s+/g, "_")}`}
            >
              {tab.label}
              {tab.value !== "All" && (
                <span className="ml-1.5 opacity-60">
                  (
                  {
                    (disputes ?? []).filter((d) => d.status === tab.value)
                      .length
                  }
                  )
                </span>
              )}
            </Button>
          ))}
        </div>

        {/* Table */}
        <Card data-ocid="disputes.table.card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <FileQuestion className="w-4 h-4" />
              {filter === "All" ? "All Disputes" : `${filter} Disputes`} (
              {filtered.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-2 p-4" data-ocid="disputes.loading_state">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-16 text-center"
                data-ocid="disputes.empty_state"
              >
                <FileQuestion className="w-10 h-10 text-muted-foreground/30 mb-3" />
                <p className="text-sm font-medium text-muted-foreground">
                  No disputes found
                </p>
                <p className="text-xs text-muted-foreground/70 mt-1">
                  {filter === "All"
                    ? "No disputes have been filed yet."
                    : `No ${filter.toLowerCase().replace("underreview", "under review")} disputes.`}
                </p>
                <Link to="/disputes/new" className="mt-4">
                  <Button
                    size="sm"
                    className="text-xs"
                    data-ocid="disputes.empty_state.file_button"
                  >
                    File a Dispute
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="w-8 px-4 py-2.5" />
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                        ID
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                        Survey No.
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                        Filed By
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                        Type
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                        Filed On
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                        Status
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((d, i) => (
                      <DisputeRow
                        key={d.id.toString()}
                        dispute={d}
                        index={i + 1}
                        canUpdateStatus={canUpdateStatus}
                        onUpdateClick={setUpdateTarget}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Role hint for citizens */}
        {!canUpdateStatus && (disputes ?? []).length > 0 && (
          <p className="text-xs text-muted-foreground text-center">
            Click any row to view full details. Only authorized verifiers can
            update dispute status.
          </p>
        )}
      </div>

      {/* Update Status Modal */}
      {updateTarget && (
        <UpdateStatusModal
          dispute={updateTarget}
          open={true}
          onClose={() => setUpdateTarget(null)}
        />
      )}
    </Layout>
  );
}
