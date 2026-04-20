import List "mo:core/List";
import Time "mo:core/Time";
import TransferTypes "../types/transfer";
import LandTypes "../types/land";
import NotifTypes "../types/notification";
import Common "../types/common";
import TransferLib "../lib/transfer";
import LandLib "../lib/land";
import NotifLib "../lib/notification";
import AuditTypes "../types/audit";
import AuditLib "../lib/audit";

mixin (
  transfers : List.List<TransferTypes.TransferRequest>,
  nextTransferId : { var value : Nat },
  parcels : List.List<LandTypes.LandParcel>,
  notifications : List.List<NotifTypes.Notification>,
  nextNotifId : { var value : Nat },
  auditLogs : List.List<AuditTypes.AuditLog>,
  nextAuditId : { var value : Nat },
) {
  public shared ({ caller }) func requestTransfer(input : TransferTypes.CreateTransferInput) : async TransferTypes.TransferRequest {
    let now = Time.now();
    let (req, newId) = TransferLib.createRequest(transfers, nextTransferId.value, input, now);
    nextTransferId.value := newId;

    // Mark parcel as UnderTransfer
    switch (LandLib.getParcelBySurveyNumber(parcels, input.surveyNumber)) {
      case (?p) {
        ignore LandLib.updateParcel(parcels, {
          id = p.id;
          village = null; district = null; state = null;
          areaHectares = null; declaredValue = null;
          status = ?#UnderTransfer;
        }, now);
      };
      case null {};
    };

    // Emit notification to current owner
    let (_, newNotifId) = NotifLib.addNotification(
      notifications, nextNotifId.value,
      input.fromOwnerName, "",
      #TransferInitiated,
      "Dear " # input.fromOwnerName # ", a transfer request for your land parcel " # input.surveyNumber # " has been initiated. Contact your local Revenue Office if you did not authorize this.",
      now,
    );
    nextNotifId.value := newNotifId;

    let (_, newAuditId) = AuditLib.appendLog(
      auditLogs, nextAuditId.value,
      #TransferRequested, req.id, "TransferRequest",
      caller.toText(),
      "Transfer requested for parcel " # input.surveyNumber # " from " # input.fromOwnerName # " to " # input.toOwnerName,
      now,
    );
    nextAuditId.value := newAuditId;
    req
  };

  public shared ({ caller }) func resolveTransfer(input : TransferTypes.ResolveTransferInput) : async ?TransferTypes.TransferRequest {
    let now = Time.now();
    let result = TransferLib.resolveRequest(transfers, input, now);
    switch (result) {
      case (?req) {
        if (input.approved) {
          // Apply ownership change on parcel
          ignore LandLib.applyOwnershipTransfer(
            parcels, req.surveyNumber,
            req.toOwnerName, req.toOwnerAadhaar,
            input.verifierId, input.notes, now,
          );
          // Refresh fraud scores after transfer
          let transferSummaries = transfers.map<TransferTypes.TransferRequest, { surveyNumber : Common.SurveyNumber; requestedAt : Common.Timestamp; verifierId : ?Common.OfficerId }>(
            func(t) { { surveyNumber = t.surveyNumber; requestedAt = t.requestedAt; verifierId = t.verifierId } }
          );
          LandLib.refreshFraudScores(parcels, transferSummaries, now);

          let (_, newNotifId) = NotifLib.addNotification(
            notifications, nextNotifId.value,
            req.toOwnerName, "",
            #TransferApproved,
            "Dear " # req.toOwnerName # ", ownership of land parcel " # req.surveyNumber # " has been transferred to you. Approved by Officer " # input.verifierId # ".",
            now,
          );
          nextNotifId.value := newNotifId;

          let (_, newAuditId) = AuditLib.appendLog(
            auditLogs, nextAuditId.value,
            #TransferApproved, req.id, "TransferRequest",
            input.verifierId,
            "Transfer approved for parcel " # req.surveyNumber # ". New owner: " # req.toOwnerName,
            now,
          );
          nextAuditId.value := newAuditId;
        } else {
          // Restore parcel status to Active
          switch (LandLib.getParcelBySurveyNumber(parcels, req.surveyNumber)) {
            case (?p) {
              ignore LandLib.updateParcel(parcels, {
                id = p.id;
                village = null; district = null; state = null;
                areaHectares = null; declaredValue = null;
                status = ?#Active;
              }, now);
            };
            case null {};
          };

          let (_, newNotifId) = NotifLib.addNotification(
            notifications, nextNotifId.value,
            req.fromOwnerName, "",
            #TransferRejected,
            "Dear " # req.fromOwnerName # ", the transfer request for land parcel " # req.surveyNumber # " has been rejected. Reason: " # input.notes,
            now,
          );
          nextNotifId.value := newNotifId;

          let (_, newAuditId) = AuditLib.appendLog(
            auditLogs, nextAuditId.value,
            #TransferRejected, req.id, "TransferRequest",
            input.verifierId,
            "Transfer rejected for parcel " # req.surveyNumber # ". Reason: " # input.notes,
            now,
          );
          nextAuditId.value := newAuditId;
        };
      };
      case null {};
    };
    result
  };

  public query func listTransferRequests() : async [TransferTypes.TransferRequest] {
    TransferLib.listRequests(transfers)
  };

  public query func listPendingTransfers() : async [TransferTypes.TransferRequest] {
    TransferLib.listPendingRequests(transfers)
  };

  public query func getTransferRequest(id : Nat) : async ?TransferTypes.TransferRequest {
    TransferLib.getRequest(transfers, id)
  };
};
