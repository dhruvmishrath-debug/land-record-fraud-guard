import List "mo:core/List";
import TransferTypes "../types/transfer";
import Common "../types/common";

module {
  public func createRequest(
    requests : List.List<TransferTypes.TransferRequest>,
    nextId : Nat,
    input : TransferTypes.CreateTransferInput,
    now : Common.Timestamp,
  ) : (TransferTypes.TransferRequest, Nat) {
    let req : TransferTypes.TransferRequest = {
      id = nextId;
      surveyNumber = input.surveyNumber;
      fromOwnerName = input.fromOwnerName;
      fromOwnerAadhaar = input.fromOwnerAadhaar;
      toOwnerName = input.toOwnerName;
      toOwnerAadhaar = input.toOwnerAadhaar;
      transferReason = input.transferReason;
      biometricConfirmed = input.biometricConfirmed;
      status = #Pending;
      verifierId = null;
      verifierNotes = "";
      requestedAt = now;
      resolvedAt = null;
    };
    requests.add(req);
    (req, nextId + 1)
  };

  public func resolveRequest(
    requests : List.List<TransferTypes.TransferRequest>,
    input : TransferTypes.ResolveTransferInput,
    now : Common.Timestamp,
  ) : ?TransferTypes.TransferRequest {
    var result : ?TransferTypes.TransferRequest = null;
    requests.mapInPlace(
      func(r) {
        if (r.id == input.transferId) {
          let updated : TransferTypes.TransferRequest = {
            r with
            status = if (input.approved) #Approved else #Rejected;
            verifierId = ?input.verifierId;
            verifierNotes = input.notes;
            resolvedAt = ?now;
          };
          result := ?updated;
          updated
        } else { r }
      }
    );
    result
  };

  public func getRequest(
    requests : List.List<TransferTypes.TransferRequest>,
    id : Nat,
  ) : ?TransferTypes.TransferRequest {
    requests.find(func(r) { r.id == id })
  };

  public func listRequests(
    requests : List.List<TransferTypes.TransferRequest>,
  ) : [TransferTypes.TransferRequest] {
    requests.toArray()
  };

  public func listPendingRequests(
    requests : List.List<TransferTypes.TransferRequest>,
  ) : [TransferTypes.TransferRequest] {
    requests.filter(func(r) { r.status == #Pending }).toArray()
  };

  public func countPending(
    requests : List.List<TransferTypes.TransferRequest>,
  ) : Nat {
    requests.foldLeft(
      0,
      func(acc : Nat, r : TransferTypes.TransferRequest) : Nat {
        if (r.status == #Pending) acc + 1 else acc
      }
    )
  };

  public func seedSampleTransfers(
    requests : List.List<TransferTypes.TransferRequest>,
    nextId : Nat,
    now : Common.Timestamp,
  ) : Nat {
    let day : Int = 24 * 60 * 60 * 1_000_000_000;

    // Pending transfer (recent)
    let t1 : TransferTypes.TransferRequest = {
      id = nextId;
      surveyNumber = "SR-2024-004";
      fromOwnerName = "Sunita Verma";
      fromOwnerAadhaar = "5432-9876-5432";
      toOwnerName = "Rajendra Singh Chauhan";
      toOwnerAadhaar = "9876-5432-1234";
      transferReason = "Sale of agricultural land";
      biometricConfirmed = true;
      status = #Pending;
      verifierId = null;
      verifierNotes = "";
      requestedAt = now - (10 * day);
      resolvedAt = null;
    };

    // Approved transfer (older)
    let t2 : TransferTypes.TransferRequest = {
      id = nextId + 1;
      surveyNumber = "SR-2024-002";
      fromOwnerName = "Harish Chandra Mishra";
      fromOwnerAadhaar = "1111-2222-3333";
      toOwnerName = "Savitri Devi Singh";
      toOwnerAadhaar = "3421-5678-9012";
      transferReason = "Inheritance";
      biometricConfirmed = true;
      status = #Approved;
      verifierId = ?"OFF-001";
      verifierNotes = "Documents verified. Inheritance claim valid.";
      requestedAt = now - (310 * day);
      resolvedAt = ?(now - (305 * day));
    };

    // Rejected transfer
    let t3 : TransferTypes.TransferRequest = {
      id = nextId + 2;
      surveyNumber = "SR-2024-008";
      fromOwnerName = "Phool Kumari Chauhan";
      fromOwnerAadhaar = "1234-5678-9012";
      toOwnerName = "Unknown Party";
      toOwnerAadhaar = "0000-0000-0000";
      transferReason = "Sale";
      biometricConfirmed = false;
      status = #Rejected;
      verifierId = ?"OFF-002";
      verifierNotes = "Biometric confirmation missing. Aadhaar could not be verified.";
      requestedAt = now - (40 * day);
      resolvedAt = ?(now - (38 * day));
    };

    requests.add(t1);
    requests.add(t2);
    requests.add(t3);
    nextId + 3
  };
};
