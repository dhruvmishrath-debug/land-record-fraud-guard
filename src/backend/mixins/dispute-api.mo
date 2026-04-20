import List "mo:core/List";
import Time "mo:core/Time";
import DisputeTypes "../types/dispute";
import DisputeLib "../lib/dispute";
import AuditTypes "../types/audit";
import AuditLib "../lib/audit";

mixin (
  disputes : List.List<DisputeTypes.Dispute>,
  nextDisputeId : { var value : Nat },
  auditLogs : List.List<AuditTypes.AuditLog>,
  nextAuditId : { var value : Nat },
) {
  public shared ({ caller }) func fileDispute(input : DisputeTypes.CreateDisputeInput) : async DisputeTypes.Dispute {
    let now = Time.now();
    let (d, newId) = DisputeLib.createDispute(disputes, nextDisputeId.value, input, now);
    nextDisputeId.value := newId;
    let (_, newAuditId) = AuditLib.appendLog(
      auditLogs, nextAuditId.value,
      #DisputeFiled, d.id, "Dispute",
      caller.toText(),
      "Dispute filed by " # input.filerName # " for parcel " # input.surveyNumber,
      now,
    );
    nextAuditId.value := newAuditId;
    d
  };

  public shared ({ caller }) func updateDisputeStatus(input : DisputeTypes.UpdateDisputeInput) : async ?DisputeTypes.Dispute {
    let now = Time.now();
    let result = DisputeLib.updateDispute(disputes, input, now);
    switch (result) {
      case (?d) {
        let (_, newAuditId) = AuditLib.appendLog(
          auditLogs, nextAuditId.value,
          #DisputeUpdated, d.id, "Dispute",
          caller.toText(),
          "Dispute " # d.id.toText() # " updated to status: " # debug_show(d.status),
          now,
        );
        nextAuditId.value := newAuditId;
      };
      case null {};
    };
    result
  };

  public query func listDisputes() : async [DisputeTypes.Dispute] {
    DisputeLib.listDisputes(disputes)
  };

  public query func getDispute(id : Nat) : async ?DisputeTypes.Dispute {
    DisputeLib.getDispute(disputes, id)
  };
};
