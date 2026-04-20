import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";
import { MapPin, Plus, Search, X } from "lucide-react";
import { useState } from "react";
import { FraudBadge } from "../components/FraudBadge";
import { Layout } from "../components/Layout";
import { ParcelStatusBadge } from "../components/StatusBadge";
import { useRole } from "../context/RoleContext";
import {
  useListLandRecords,
  useSearchByOwnerName,
  useSearchBySurveyNumber,
} from "../hooks/useBackend";
import type { LandParcel } from "../types";

function formatCurrency(val: bigint): string {
  return `₹${Number(val).toLocaleString("en-IN")}`;
}

function TableSkeleton() {
  return (
    <div className="divide-y divide-border" data-ocid="records.loading_state">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3">
          <Skeleton className="h-4 w-24 flex-shrink-0" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-36 flex-1" />
          <Skeleton className="h-4 w-20 flex-shrink-0" />
          <Skeleton className="h-4 w-24 flex-shrink-0" />
          <Skeleton className="h-5 w-16 flex-shrink-0" />
          <Skeleton className="h-5 w-16 flex-shrink-0" />
          <Skeleton className="h-7 w-14 flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}

function RecordRow({ parcel, index }: { parcel: LandParcel; index: number }) {
  const navigate = useNavigate();

  const handleRowNav = () =>
    navigate({ to: "/records/$id", params: { id: parcel.id.toString() } });

  return (
    <tr
      className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
      data-ocid={`records.item.${index}`}
      onClick={handleRowNav}
      onKeyDown={(e) => e.key === "Enter" && handleRowNav()}
      tabIndex={0}
    >
      <td className="px-4 py-3 font-mono text-xs font-medium text-foreground whitespace-nowrap">
        {parcel.surveyNumber}
      </td>
      <td className="px-4 py-3 text-sm font-medium text-foreground max-w-[160px] truncate">
        {parcel.currentOwnerName}
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {parcel.village}, {parcel.district}
      </td>
      <td className="px-4 py-3 text-sm text-right font-mono whitespace-nowrap">
        {parcel.areaHectares.toFixed(2)} ha
      </td>
      <td className="px-4 py-3 text-sm text-right font-mono whitespace-nowrap text-foreground">
        {formatCurrency(parcel.declaredValue)}
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <ParcelStatusBadge status={parcel.status} />
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <FraudBadge risk={parcel.fraudRisk} />
      </td>
      <td
        className="px-4 py-3 text-right"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <Link to="/records/$id" params={{ id: parcel.id.toString() }}>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7 text-primary hover:text-primary hover:bg-primary/10"
            data-ocid={`records.view_button.${index}`}
          >
            View
          </Button>
        </Link>
      </td>
    </tr>
  );
}

export default function RecordsPage() {
  const { currentUser } = useRole();
  const [search, setSearch] = useState("");
  const [searchMode, setSearchMode] = useState<"owner" | "survey">("owner");

  const { data: allRecords, isLoading: allLoading } = useListLandRecords();
  const { data: ownerResults, isLoading: ownerLoading } = useSearchByOwnerName(
    searchMode === "owner" ? search : "",
  );
  const { data: surveyResults, isLoading: surveyLoading } =
    useSearchBySurveyNumber(searchMode === "survey" ? search : "");

  const isSearching = search.trim().length > 0;
  const displayRecords = isSearching
    ? searchMode === "owner"
      ? (ownerResults ?? [])
      : (surveyResults ?? [])
    : (allRecords ?? []);
  const isLoading = isSearching
    ? searchMode === "owner"
      ? ownerLoading
      : surveyLoading
    : allLoading;

  const highRiskCount = (allRecords ?? []).filter(
    (p) => p.fraudRisk.toString() === "High",
  ).length;

  return (
    <Layout>
      <div className="space-y-6" data-ocid="records.page">
        {/* Page Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              Land Records
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {allRecords?.length ?? 0} parcels registered
              {highRiskCount > 0 && (
                <span className="ml-2 text-destructive font-medium">
                  · {highRiskCount} high-risk
                </span>
              )}
            </p>
          </div>
          {currentUser.role === "Admin" && (
            <Link to="/admin">
              <Button
                size="sm"
                className="gap-2 flex-shrink-0"
                data-ocid="records.add_record_button"
              >
                <Plus className="w-4 h-4" />
                Add Record
              </Button>
            </Link>
          )}
        </div>

        {/* Search Bar */}
        <Card className="border-border/60">
          <CardContent className="p-3">
            <div className="flex gap-2 items-center">
              {/* Mode toggles */}
              <div className="flex gap-1 flex-shrink-0 bg-muted/50 rounded-lg p-0.5">
                <Button
                  variant={searchMode === "owner" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setSearchMode("owner")}
                  className="text-xs h-7 px-3 rounded-md"
                  data-ocid="records.search_by_owner_tab"
                >
                  By Owner
                </Button>
                <Button
                  variant={searchMode === "survey" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setSearchMode("survey")}
                  className="text-xs h-7 px-3 rounded-md"
                  data-ocid="records.search_by_survey_tab"
                >
                  By Survey No.
                </Button>
              </div>

              {/* Search input */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder={
                    searchMode === "owner"
                      ? "Search by owner name, e.g. Ramesh Kumar..."
                      : "Search by survey number, e.g. SRV-2024-001..."
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 h-8 text-sm pr-8"
                  data-ocid="records.search_input"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Clear search"
                    data-ocid="records.clear_search_button"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Active search indicator */}
            {isSearching && !isLoading && (
              <p className="text-xs text-muted-foreground mt-2 ml-1">
                {displayRecords.length} result
                {displayRecords.length !== 1 ? "s" : ""} for{" "}
                <span className="font-medium text-foreground">"{search}"</span>
              </p>
            )}
          </CardContent>
        </Card>

        {/* Records Table */}
        <Card className="border-border/60 overflow-hidden">
          <CardHeader className="pb-2 pt-4 px-4 border-b border-border/50 bg-muted/20">
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <MapPin className="w-4 h-4 text-primary" />
              {isSearching
                ? `Search Results — ${displayRecords.length} parcel${displayRecords.length !== 1 ? "s" : ""} found`
                : "All Registered Parcels"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <TableSkeleton />
            ) : displayRecords.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-16 text-center px-6"
                data-ocid="records.empty_state"
              >
                <div className="w-14 h-14 rounded-full bg-muted/60 flex items-center justify-center mb-4">
                  <MapPin className="w-6 h-6 text-muted-foreground/50" />
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-1">
                  {isSearching ? "No matching records" : "No land records yet"}
                </h3>
                <p className="text-xs text-muted-foreground max-w-sm">
                  {isSearching
                    ? `No parcels found matching "${search}". Try a different name or survey number.`
                    : "No parcels have been registered in the system. Admins can add records from the Admin panel."}
                </p>
                {isSearching ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-4 text-xs h-8"
                    onClick={() => setSearch("")}
                    data-ocid="records.clear_empty_state_button"
                  >
                    Clear Search
                  </Button>
                ) : currentUser.role === "Admin" ? (
                  <Link to="/admin" className="mt-4">
                    <Button size="sm" className="text-xs h-8">
                      Add First Record
                    </Button>
                  </Link>
                ) : null}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px]">
                  <thead>
                    <tr className="bg-muted/20 border-b border-border/50">
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                        Survey No.
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                        Owner
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                        Village / District
                      </th>
                      <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                        Area
                      </th>
                      <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                        Declared Value
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                        Status
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                        Fraud Risk
                      </th>
                      <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayRecords.map((parcel, i) => (
                      <RecordRow
                        key={parcel.id.toString()}
                        parcel={parcel}
                        index={i + 1}
                      />
                    ))}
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
