import Common "common";

module {
  public type DisputeType = { #OwnershipClaim; #BoundaryDispute; #FraudSuspicion; #DocumentForgery; #Other };

  public type Dispute = {
    id : Nat;
    surveyNumber : Common.SurveyNumber;
    filerName : Text;
    filerContact : Text;
    disputeType : DisputeType;
    description : Text;
    status : Common.DisputeStatus;
    assignedOfficerId : ?Common.OfficerId;
    resolutionNotes : Text;
    filedAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type CreateDisputeInput = {
    surveyNumber : Common.SurveyNumber;
    filerName : Text;
    filerContact : Text;
    disputeType : DisputeType;
    description : Text;
  };

  public type UpdateDisputeInput = {
    disputeId : Nat;
    status : Common.DisputeStatus;
    assignedOfficerId : ?Common.OfficerId;
    resolutionNotes : Text;
  };
};
