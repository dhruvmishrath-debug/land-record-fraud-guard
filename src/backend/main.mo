import List "mo:core/List";
import Time "mo:core/Time";
import LandTypes "types/land";
import TransferTypes "types/transfer";
import VerifierTypes "types/verifier";
import DisputeTypes "types/dispute";
import NotifTypes "types/notification";
import AuditTypes "types/audit";
import Common "types/common";

import LandLib "lib/land";
import TransferLib "lib/transfer";
import VerifierLib "lib/verifier";
import DisputeLib "lib/dispute";
import NotifLib "lib/notification";

import LandApi "mixins/land-api";
import TransferApi "mixins/transfer-api";
import VerifierApi "mixins/verifier-api";
import DisputeApi "mixins/dispute-api";
import NotifApi "mixins/notification-api";
import DashboardApi "mixins/dashboard-api";

actor {
  // --- State ---
  let parcels = List.empty<LandTypes.LandParcel>();
  let nextParcelIdBox = { var value : Nat = 0 };

  let transfers = List.empty<TransferTypes.TransferRequest>();
  let nextTransferIdBox = { var value : Nat = 0 };

  let verifiers = List.empty<VerifierTypes.Verifier>();

  let disputes = List.empty<DisputeTypes.Dispute>();
  let nextDisputeIdBox = { var value : Nat = 0 };

  let notifications = List.empty<NotifTypes.Notification>();
  let nextNotifIdBox = { var value : Nat = 0 };

  let auditLogs = List.empty<AuditTypes.AuditLog>();
  let nextAuditIdBox = { var value : Nat = 0 };

  // Seeded flag — prevents double-seeding across upgrades (enhanced orthogonal persistence keeps this)
  var seeded : Bool = false;

  // --- Seed sample data once on first deploy ---
  if (not seeded) {
    seeded := true;
    let now = Time.now();
    nextParcelIdBox.value := LandLib.seedSampleData(parcels, nextParcelIdBox.value, now);
    nextTransferIdBox.value := TransferLib.seedSampleTransfers(transfers, nextTransferIdBox.value, now);
    VerifierLib.seedSampleVerifiers(verifiers, now);
    nextDisputeIdBox.value := DisputeLib.seedSampleDisputes(disputes, nextDisputeIdBox.value, now);
    nextNotifIdBox.value := NotifLib.seedSampleNotifications(notifications, nextNotifIdBox.value, now);

    // Refresh fraud scores against seeded transfer data
    let transferSummaries = transfers.map<TransferTypes.TransferRequest, { surveyNumber : Common.SurveyNumber; requestedAt : Common.Timestamp; verifierId : ?Common.OfficerId }>(
      func(t) { { surveyNumber = t.surveyNumber; requestedAt = t.requestedAt; verifierId = t.verifierId } }
    );
    LandLib.refreshFraudScores(parcels, transferSummaries, now);
  };

  // --- Mixins ---
  include LandApi(parcels, nextParcelIdBox, auditLogs, nextAuditIdBox);
  include TransferApi(transfers, nextTransferIdBox, parcels, notifications, nextNotifIdBox, auditLogs, nextAuditIdBox);
  include VerifierApi(verifiers, auditLogs, nextAuditIdBox);
  include DisputeApi(disputes, nextDisputeIdBox, auditLogs, nextAuditIdBox);
  include NotifApi(notifications);
  include DashboardApi(parcels, transfers, disputes, auditLogs);
};
