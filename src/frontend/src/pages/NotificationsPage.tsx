import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  ArrowLeftRight,
  Bell,
  CheckCircle2,
  Clock,
  FileQuestion,
  Info,
  MessageSquare,
  ShieldAlert,
} from "lucide-react";
import { useState } from "react";
import { Layout } from "../components/Layout";
import { useListNotifications } from "../hooks/useBackend";
import { DeliveryStatus, NotificationType } from "../types";
import type { Notification } from "../types";

// ─── Config Maps ─────────────────────────────────────────────────────────────

const NOTIFICATION_META: Record<
  NotificationType,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCls: string;
  }
> = {
  [NotificationType.TransferInitiated]: {
    label: "Transfer Initiated",
    icon: ArrowLeftRight,
    badgeCls: "bg-primary/10 text-primary border-primary/20",
  },
  [NotificationType.TransferApproved]: {
    label: "Transfer Approved",
    icon: CheckCircle2,
    badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  [NotificationType.TransferRejected]: {
    label: "Transfer Rejected",
    icon: AlertTriangle,
    badgeCls: "bg-red-50 text-red-700 border-red-200",
  },
  [NotificationType.DisputeFiled]: {
    label: "Dispute Filed",
    icon: FileQuestion,
    badgeCls: "bg-orange-50 text-orange-700 border-orange-200",
  },
  [NotificationType.FraudAlert]: {
    label: "Fraud Alert",
    icon: ShieldAlert,
    badgeCls: "bg-amber-50 text-amber-700 border-amber-200",
  },
};

const ALL_FILTER = "__all__";

function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Sample Data ─────────────────────────────────────────────────────────────

const SAMPLE_NOTIFICATIONS: Notification[] = [
  {
    id: 1n,
    notificationType: NotificationType.FraudAlert,
    recipientName: "Vinod Patel",
    recipientPhone: "+91 98123 45678",
    message:
      "ALERT: A high fraud risk flag has been raised on land parcel RJ-612 linked to your Aadhaar. An investigation is underway. Please contact the Revenue Department immediately. Case: FR-2024-89.",
    deliveryStatus: DeliveryStatus.Sent,
    sentAt: BigInt(Date.now() - 25 * 60 * 1000) * 1_000_000n,
  },
  {
    id: 2n,
    notificationType: NotificationType.TransferInitiated,
    recipientName: "Suresh Singh",
    recipientPhone: "+91 94528 71234",
    message:
      "Dear Suresh Singh, a transfer request has been initiated for your land parcel RJ-501, Survey No. 14/3, Rampur. Your Aadhaar-verified identity confirms you as the current owner. Ref: KLR-7890.",
    deliveryStatus: DeliveryStatus.Sent,
    sentAt: BigInt(Date.now() - 2 * 60 * 60 * 1000) * 1_000_000n,
  },
  {
    id: 3n,
    notificationType: NotificationType.TransferApproved,
    recipientName: "Meena Sharma",
    recipientPhone: "+91 97834 52910",
    message:
      "Dear Meena Sharma, your land ownership transfer for Survey No. 9B/1, Ramnagar has been APPROVED by Tehsil Officer Priya Singh (ID: VER-002). The official record has been updated. Ref: KLR-7891.",
    deliveryStatus: DeliveryStatus.Sent,
    sentAt: BigInt(Date.now() - 5 * 60 * 60 * 1000) * 1_000_000n,
  },
  {
    id: 4n,
    notificationType: NotificationType.DisputeFiled,
    recipientName: "Anil Kumar",
    recipientPhone: "+91 90012 34567",
    message:
      "A boundary dispute has been filed against land parcel RJ-289, registered under your name. Case ID: D-1042. Please visit the Tehsil office within 15 days to present your documentation.",
    deliveryStatus: DeliveryStatus.Pending,
    sentAt: BigInt(Date.now() - 1 * 24 * 60 * 60 * 1000) * 1_000_000n,
  },
  {
    id: 5n,
    notificationType: NotificationType.TransferRejected,
    recipientName: "Geeta Devi",
    recipientPhone: "+91 88765 43210",
    message:
      "Dear Geeta Devi, your transfer request (Ref: KLR-7893) for Survey No. 12A/4 has been REJECTED. Reason: Biometric mismatch detected. Please reapply with correct identity documents.",
    deliveryStatus: DeliveryStatus.Sent,
    sentAt: BigInt(Date.now() - 2 * 24 * 60 * 60 * 1000) * 1_000_000n,
  },
  {
    id: 6n,
    notificationType: NotificationType.TransferInitiated,
    recipientName: "Ramesh Yadav",
    recipientPhone: "+91 91234 56789",
    message:
      "Dear Ramesh Yadav, a transfer request has been submitted for your land RJ-745, Survey No. 22/7, Sultanpur. Verification by the authorised Tehsil officer is pending. Ref: KLR-7894.",
    deliveryStatus: DeliveryStatus.Pending,
    sentAt: BigInt(Date.now() - 3 * 24 * 60 * 60 * 1000) * 1_000_000n,
  },
  {
    id: 7n,
    notificationType: NotificationType.DisputeFiled,
    recipientName: "Sunita Verma",
    recipientPhone: "+91 99876 54321",
    message:
      "A title dispute has been filed against parcel RJ-310 (Survey No. 8/2) under your ownership. Case ID: D-1043. The Grievance Cell will contact you within 7 working days.",
    deliveryStatus: DeliveryStatus.Sent,
    sentAt: BigInt(Date.now() - 4 * 24 * 60 * 60 * 1000) * 1_000_000n,
  },
  {
    id: 8n,
    notificationType: NotificationType.TransferApproved,
    recipientName: "Deepak Tiwari",
    recipientPhone: "+91 87654 32109",
    message:
      "Dear Deepak Tiwari, ownership of Survey No. 5/11, Chandpur has been officially transferred to you. The revenue record is now updated. Verify at: tehsil.gov.in. Ref: KLR-7880.",
    deliveryStatus: DeliveryStatus.Sent,
    sentAt: BigInt(Date.now() - 5 * 24 * 60 * 60 * 1000) * 1_000_000n,
  },
];

// ─── Table Row ────────────────────────────────────────────────────────────────

function NotificationTableRow({
  notification,
  index,
}: { notification: Notification; index: number }) {
  const meta = NOTIFICATION_META[notification.notificationType];
  const TypeIcon = meta.icon;
  const isSent = notification.deliveryStatus === DeliveryStatus.Sent;

  return (
    <tr
      className="border-b border-border/50 hover:bg-muted/30 transition-colors"
      data-ocid={`notifications.item.${index}`}
    >
      {/* Recipient */}
      <td className="py-3 px-4">
        <div className="font-medium text-sm text-foreground truncate max-w-[140px]">
          {notification.recipientName}
        </div>
        <div className="text-xs font-mono text-muted-foreground mt-0.5">
          {notification.recipientPhone}
        </div>
      </td>

      {/* Notification Type */}
      <td className="py-3 px-4">
        <Badge
          variant="outline"
          className={`text-xs flex items-center gap-1.5 w-fit ${meta.badgeCls}`}
          data-ocid={`notifications.type_badge.${index}`}
        >
          <TypeIcon className="w-3 h-3 flex-shrink-0" />
          {meta.label}
        </Badge>
      </td>

      {/* Message Preview */}
      <td className="py-3 px-4 max-w-[300px]">
        <p className="text-sm text-foreground/80 line-clamp-2 leading-snug">
          {notification.message}
        </p>
      </td>

      {/* Delivery Status */}
      <td className="py-3 px-4 text-center">
        {isSent ? (
          <span
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700"
            data-ocid={`notifications.status_sent.${index}`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Sent
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
            data-ocid={`notifications.status_pending.${index}`}
          >
            <Clock className="w-4 h-4" />
            Pending
          </span>
        )}
      </td>

      {/* Timestamp */}
      <td className="py-3 px-4 text-right whitespace-nowrap">
        <span className="text-xs text-muted-foreground">
          {formatTimestamp(notification.sentAt)}
        </span>
      </td>
    </tr>
  );
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────

function TableSkeleton() {
  return (
    <>
      {(["s1", "s2", "s3", "s4", "s5"] as const).map((k) => (
        <tr key={k} className="border-b border-border/50">
          <td className="py-3 px-4">
            <Skeleton className="h-4 w-28 mb-1" />
            <Skeleton className="h-3 w-24" />
          </td>
          <td className="py-3 px-4">
            <Skeleton className="h-5 w-36 rounded-full" />
          </td>
          <td className="py-3 px-4">
            <Skeleton className="h-4 w-full mb-1" />
            <Skeleton className="h-4 w-3/4" />
          </td>
          <td className="py-3 px-4 text-center">
            <Skeleton className="h-4 w-14 mx-auto" />
          </td>
          <td className="py-3 px-4 text-right">
            <Skeleton className="h-3 w-28 ml-auto" />
          </td>
        </tr>
      ))}
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function NotificationsPage() {
  const { data: backendNotifications, isLoading } = useListNotifications();
  const [filterType, setFilterType] = useState<string>(ALL_FILTER);

  const rawNotifications =
    !backendNotifications || backendNotifications.length === 0
      ? SAMPLE_NOTIFICATIONS
      : backendNotifications;

  // Sort newest first
  const sorted = [...rawNotifications].sort((a, b) =>
    Number(b.sentAt - a.sentAt),
  );

  // Apply filter
  const displayed =
    filterType === ALL_FILTER
      ? sorted
      : sorted.filter(
          (n) => n.notificationType === (filterType as NotificationType),
        );

  const sentCount = rawNotifications.filter(
    (n) => n.deliveryStatus === DeliveryStatus.Sent,
  ).length;
  const pendingCount = rawNotifications.filter(
    (n) => n.deliveryStatus === DeliveryStatus.Pending,
  ).length;

  return (
    <Layout>
      <div className="space-y-6" data-ocid="notifications.page">
        {/* Page Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-3">
              <Bell className="w-6 h-6 text-primary" />
              Notification Log
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Simulated SMS / WhatsApp alerts sent to land owners
            </p>
          </div>

          {/* Summary Chips */}
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-3 py-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {sentCount} Sent
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-muted text-muted-foreground border border-border rounded-full px-3 py-1">
              <Clock className="w-3.5 h-3.5" />
              {pendingCount} Pending
            </span>
          </div>
        </div>

        {/* Info Banner */}
        <div
          className="flex items-start gap-3 p-4 bg-primary/5 border border-primary/20 rounded-lg"
          data-ocid="notifications.info_banner"
        >
          <Info className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-primary">
              Simulated Notifications
            </p>
            <p className="text-xs text-primary/80 mt-0.5">
              These entries represent what would be sent to landowners via SMS
              or WhatsApp. In a production deployment, they would be dispatched
              through the government&apos;s authorised messaging gateway (e.g.
              CDAC SMS API or Gupshup WhatsApp Business). No real messages have
              been sent.
            </p>
          </div>
        </div>

        {/* Table Card */}
        <Card data-ocid="notifications.table_card">
          <CardHeader className="pb-3 flex flex-row items-center justify-between gap-4 flex-wrap">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              All Notifications
              <span className="text-muted-foreground font-normal">
                ({displayed.length}
                {filterType !== ALL_FILTER ? " filtered" : ""})
              </span>
            </CardTitle>

            {/* Filter */}
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger
                className="w-52 h-8 text-xs"
                data-ocid="notifications.filter.select"
              >
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_FILTER}>All Notifications</SelectItem>
                {Object.entries(NOTIFICATION_META).map(([key, meta]) => (
                  <SelectItem key={key} value={key}>
                    {meta.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardHeader>

          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="py-2.5 px-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Recipient
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Notification Type
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Message Preview
                  </th>
                  <th className="py-2.5 px-4 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Delivery
                  </th>
                  <th className="py-2.5 px-4 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Timestamp
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <TableSkeleton />
                ) : displayed.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <div
                        className="flex flex-col items-center justify-center py-16 text-center"
                        data-ocid="notifications.empty_state"
                      >
                        <Bell className="w-10 h-10 text-muted-foreground/30 mb-3" />
                        <p className="text-sm font-medium text-muted-foreground">
                          {filterType !== ALL_FILTER
                            ? `No ${NOTIFICATION_META[filterType as NotificationType]?.label ?? ""} notifications`
                            : "No notifications yet"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {filterType !== ALL_FILTER
                            ? "Try changing the filter above."
                            : "Notifications will appear here when transfers and disputes are processed."}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  displayed.map((n, i) => (
                    <NotificationTableRow
                      key={n.id.toString()}
                      notification={n}
                      index={i + 1}
                    />
                  ))
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
