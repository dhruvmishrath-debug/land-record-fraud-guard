import Common "common";

module {
  public type TransferRequest = {
    id : Nat;
    surveyNumber : Common.SurveyNumber;
    fromOwnerName : Text;
    fromOwnerAadhaar : Common.AadhaarNumber;
    toOwnerName : Text;
    toOwnerAadhaar : Common.AadhaarNumber;
    transferReason : Text;
    biometricConfirmed : Bool;
    status : Common.TransferStatus;
    verifierId : ?Common.OfficerId;
    verifierNotes : Text;
    requestedAt : Common.Timestamp;
    resolvedAt : ?Common.Timestamp;
  };

  public type CreateTransferInput = {
    surveyNumber : Common.SurveyNumber;
    fromOwnerName : Text;
    fromOwnerAadhaar : Common.AadhaarNumber;
    toOwnerName : Text;
    toOwnerAadhaar : Common.AadhaarNumber;
    transferReason : Text;
    biometricConfirmed : Bool;
  };

  public type ResolveTransferInput = {
    transferId : Nat;
    approved : Bool;
    verifierId : Common.OfficerId;
    notes : Text;
  };
};
