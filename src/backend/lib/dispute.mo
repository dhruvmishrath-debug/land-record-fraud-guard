import List "mo:core/List";
import DisputeTypes "../types/dispute";
import Common "../types/common";

module {
  public func createDispute(
    disputes : List.List<DisputeTypes.Dispute>,
    nextId : Nat,
    input : DisputeTypes.CreateDisputeInput,
    now : Common.Timestamp,
  ) : (DisputeTypes.Dispute, Nat) {
    let d : DisputeTypes.Dispute = {
      id = nextId;
      surveyNumber = input.surveyNumber;
      filerName = input.filerName;
      filerContact = input.filerContact;
      disputeType = input.disputeType;
      description = input.description;
      status = #Open;
      assignedOfficerId = null;
      resolutionNotes = "";
      filedAt = now;
      updatedAt = now;
    };
    disputes.add(d);
    (d, nextId + 1)
  };

  public func updateDispute(
    disputes : List.List<DisputeTypes.Dispute>,
    input : DisputeTypes.UpdateDisputeInput,
    now : Common.Timestamp,
  ) : ?DisputeTypes.Dispute {
    var result : ?DisputeTypes.Dispute = null;
    disputes.mapInPlace(
      func(d) {
        if (d.id == input.disputeId) {
          let updated : DisputeTypes.Dispute = {
            d with
            status = input.status;
            assignedOfficerId = switch (input.assignedOfficerId) {
              case (?oid) ?oid;
              case null d.assignedOfficerId;
            };
            resolutionNotes = if (input.resolutionNotes == "") d.resolutionNotes else input.resolutionNotes;
            updatedAt = now;
          };
          result := ?updated;
          updated
        } else { d }
      }
    );
    result
  };

  public func getDispute(
    disputes : List.List<DisputeTypes.Dispute>,
    id : Nat,
  ) : ?DisputeTypes.Dispute {
    disputes.find(func(d) { d.id == id })
  };

  public func listDisputes(
    disputes : List.List<DisputeTypes.Dispute>,
  ) : [DisputeTypes.Dispute] {
    disputes.toArray()
  };

  public func countOpen(
    disputes : List.List<DisputeTypes.Dispute>,
  ) : Nat {
    disputes.foldLeft(
      0,
      func(acc : Nat, d : DisputeTypes.Dispute) : Nat {
        if (d.status == #Open) acc + 1 else acc
      }
    )
  };

  public func seedSampleDisputes(
    disputes : List.List<DisputeTypes.Dispute>,
    nextId : Nat,
    now : Common.Timestamp,
  ) : Nat {
    let day : Int = 24 * 60 * 60 * 1_000_000_000;

    let d1 : DisputeTypes.Dispute = {
      id = nextId;
      surveyNumber = "SR-2024-004";
      filerName = "Kamla Devi";
      filerContact = "+91-9876543210";
      disputeType = #OwnershipClaim;
      description = "The land was registered under my late husband's name. The new owner has forged documents to transfer ownership without proper legal procedure.";
      status = #UnderReview;
      assignedOfficerId = ?"OFF-001";
      resolutionNotes = "Verification of original documents initiated.";
      filedAt = now - (20 * day);
      updatedAt = now - (15 * day);
    };

    let d2 : DisputeTypes.Dispute = {
      id = nextId + 1;
      surveyNumber = "SR-2024-008";
      filerName = "Babu Lal Sharma";
      filerContact = "+91-9765432109";
      disputeType = #FraudSuspicion;
      description = "Multiple transfer attempts on this parcel in short period looks suspicious. Previous owner is untraceable.";
      status = #Open;
      assignedOfficerId = null;
      resolutionNotes = "";
      filedAt = now - (5 * day);
      updatedAt = now - (5 * day);
    };

    let d3 : DisputeTypes.Dispute = {
      id = nextId + 2;
      surveyNumber = "SR-2024-002";
      filerName = "Mohan Das Gupta";
      filerContact = "+91-9654321098";
      disputeType = #BoundaryDispute;
      description = "The surveyed area of 0.75 hectares does not match actual land boundary. Adjacent land has been encroached.";
      status = #Resolved;
      assignedOfficerId = ?"OFF-002";
      resolutionNotes = "Re-survey conducted. Boundary markers corrected. Case closed.";
      filedAt = now - (250 * day);
      updatedAt = now - (200 * day);
    };

    disputes.add(d1);
    disputes.add(d2);
    disputes.add(d3);
    nextId + 3
  };
};
