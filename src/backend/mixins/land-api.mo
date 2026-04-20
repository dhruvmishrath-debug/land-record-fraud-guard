import List "mo:core/List";
import Time "mo:core/Time";
import LandTypes "../types/land";
import Common "../types/common";
import LandLib "../lib/land";
import AuditTypes "../types/audit";
import AuditLib "../lib/audit";

mixin (
  parcels : List.List<LandTypes.LandParcel>,
  nextParcelId : { var value : Nat },
  auditLogs : List.List<AuditTypes.AuditLog>,
  nextAuditId : { var value : Nat },
) {
  public shared ({ caller }) func createLandRecord(input : LandTypes.CreateLandParcelInput) : async LandTypes.LandParcel {
    let now = Time.now();
    let (parcel, newId) = LandLib.createParcel(parcels, nextParcelId.value, input, now);
    nextParcelId.value := newId;
    let (_, newAuditId) = AuditLib.appendLog(
      auditLogs, nextAuditId.value,
      #LandRecordCreated, parcel.id, "LandParcel",
      caller.toText(),
      "Land record created: " # input.surveyNumber # " owned by " # input.ownerName,
      now,
    );
    nextAuditId.value := newAuditId;
    parcel
  };

  public shared ({ caller }) func updateLandRecord(input : LandTypes.UpdateLandParcelInput) : async ?LandTypes.LandParcel {
    let now = Time.now();
    let result = LandLib.updateParcel(parcels, input, now);
    switch (result) {
      case (?p) {
        let (_, newAuditId) = AuditLib.appendLog(
          auditLogs, nextAuditId.value,
          #LandRecordUpdated, p.id, "LandParcel",
          caller.toText(),
          "Land record updated: " # p.surveyNumber,
          now,
        );
        nextAuditId.value := newAuditId;
      };
      case null {};
    };
    result
  };

  public query func getLandRecord(id : Nat) : async ?LandTypes.LandParcel {
    LandLib.getParcel(parcels, id)
  };

  public query func listLandRecords() : async [LandTypes.LandParcel] {
    LandLib.listParcels(parcels)
  };

  public query func searchByOwnerName(ownerName : Text) : async [LandTypes.LandParcel] {
    LandLib.searchByOwner(parcels, ownerName)
  };

  public query func searchBySurveyNumber(surveyNumber : Text) : async [LandTypes.LandParcel] {
    LandLib.searchBySurveyNumber(parcels, surveyNumber)
  };

  public query func getOwnershipHistory(id : Nat) : async ?[LandTypes.OwnershipRecord] {
    switch (LandLib.getParcel(parcels, id)) {
      case (?p) ?p.ownershipHistory;
      case null null;
    }
  };
};
