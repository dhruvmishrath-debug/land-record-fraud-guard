import List "mo:core/List";
import LandTypes "../types/land";
import TransferTypes "../types/transfer";
import DisputeTypes "../types/dispute";
import AuditTypes "../types/audit";
import Common "../types/common";
import LandLib "../lib/land";
import TransferLib "../lib/transfer";
import DisputeLib "../lib/dispute";
import AuditLib "../lib/audit";

mixin (
  parcels : List.List<LandTypes.LandParcel>,
  transfers : List.List<TransferTypes.TransferRequest>,
  disputes : List.List<DisputeTypes.Dispute>,
  auditLogs : List.List<AuditTypes.AuditLog>,
) {
  public query func getGovernanceStats() : async Common.GovernanceStats {
    {
      totalRecords = parcels.size();
      pendingTransfers = TransferLib.countPending(transfers);
      flaggedRecords = LandLib.countFlagged(parcels);
      openDisputes = DisputeLib.countOpen(disputes);
      totalTransfers = transfers.size();
      totalDisputes = disputes.size();
    }
  };

  public query func getRecentActivity(limit : Nat) : async [AuditTypes.AuditLog] {
    AuditLib.recentLogs(auditLogs, limit)
  };
};
