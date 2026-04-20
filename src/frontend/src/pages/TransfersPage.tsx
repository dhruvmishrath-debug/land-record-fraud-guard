import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowLeftRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { FraudBadge } from "../components/FraudBadge";
import { Layout } from "../components/Layout";
import { TransferStatusBadge } from "../components/StatusBadge";
import { useRole } from "../context/RoleContext";
import {
  useListLandRecords,
  useListTransferRequests,
} from "../hooks/useBackend";
import { type FraudRisk, TransferStatus } from "../types";

function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function TransfersPage() {
  const { currentUser } = useRole();
  const [filter, setFilter] = useState<TransferStatus | "All">("All");
  const { data: transfers, isLoading: transfersLoading } =
    useListTransferRequests();
  const { data: parcels } = useListLandRecords();

  // Build a lookup map: surveyNumber → fraudRisk
  const fraudMap = useMemo(() => {
    const map = new Map<string, FraudRisk>();
    for (const p of parcels ?? []) {
      map.set(p.surveyNumber, p.fraudRisk);
    }
    return map;
  }, [parcels]);

  const isLoading = transfersLoading;

  const filtered =
    filter === "All"
      ? (transfers ?? [])
      : (transfers ?? []).filter((t) => t.status === filter);

  const filterTabs: { label: string; value: TransferStatus | "All" }[] = [
    { label: "All", value: "All" },
    { label: "Pending", value: TransferStatus.Pending },
    { label: "Approved", value: TransferStatus.Approved },
    { label: "Rejected", value: TransferStatus.Rejected },
  ];

  return (
    <Layout>
      <div className="space-y-6" data-ocid="transfers.page">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Transfer Requests
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              All land ownership transfer requests
            </p>
          </div>
          <Link to="/transfers/new">
            <Button
              size="sm"
              className="gap-2"
              data-ocid="transfers.new_transfer_button"
            >
              <Plus className="w-4 h-4" />
              New Transfer
            </Button>
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 flex-wrap" data-ocid="transfers.filter_tabs">
          {filterTabs.map((tab) => (
            <Button
              key={tab.value}
              variant={filter === tab.value ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(tab.value)}
              className="text-xs h-8"
              data-ocid={`transfers.filter.${tab.value.toLowerCase()}`}
            >
              {tab.label}
              {tab.value !== "All" && (
                <span className="ml-1.5 opacity-60">
                  (
                  {
                    (transfers ?? []).filter((t) => t.status === tab.value)
                      .length
                  }
                  )
                </span>
              )}
            </Button>
          ))}
        </div>

        {/* Table */}
        <Card data-ocid="transfers.table.card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4" />
              {filter === "All" ? "All Transfers" : `${filter} Transfers`} (
              {filtered.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-2 p-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-16 text-center"
                data-ocid="transfers.empty_state"
              >
                <ArrowLeftRight className="w-10 h-10 text-muted-foreground/30 mb-3" />
                <p className="text-sm font-medium text-muted-foreground">
                  No transfer requests found
                </p>
                <Link to="/transfers/new" className="mt-3">
                  <Button
                    size="sm"
                    className="text-xs"
                    data-ocid="transfers.empty_state.new_button"
                  >
                    Create First Transfer
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                        ID
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                        Survey No.
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                        From Owner
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                        To Owner
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                        Date
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                        Fraud Risk
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                        Status
                      </th>
                      {currentUser.role !== "Citizen" && (
                        <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                          Actions
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t, i) => {
                      const risk = fraudMap.get(t.surveyNumber);
                      return (
                        <tr
                          key={t.id.toString()}
                          className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                          data-ocid={`transfers.item.${i + 1}`}
                        >
                          <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                            #{t.id.toString()}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs font-medium text-foreground">
                            {t.surveyNumber}
                          </td>
                          <td className="px-4 py-3 text-sm text-foreground max-w-[140px] truncate">
                            {t.fromOwnerName}
                          </td>
                          <td className="px-4 py-3 text-sm text-foreground max-w-[140px] truncate">
                            {t.toOwnerName}
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                            {formatTimestamp(t.requestedAt)}
                          </td>
                          <td className="px-4 py-3">
                            {risk !== undefined ? (
                              <FraudBadge risk={risk} />
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                —
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <TransferStatusBadge status={t.status} />
                          </td>
                          {currentUser.role !== "Citizen" && (
                            <td className="px-4 py-3 text-right">
                              <Link to="/verifier">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-xs h-7"
                                  data-ocid={`transfers.review_button.${i + 1}`}
                                >
                                  Review
                                </Button>
                              </Link>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
