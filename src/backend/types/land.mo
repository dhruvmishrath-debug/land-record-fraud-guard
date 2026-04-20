import Common "common";

module {
  public type OwnershipRecord = {
    ownerName : Text;
    aadhaar : Common.AadhaarNumber;
    fromDate : Common.Timestamp;
    toDate : ?Common.Timestamp;
    transferredBy : ?Common.OfficerId;
    notes : Text;
  };

  public type LandParcel = {
    id : Nat;
    surveyNumber : Common.SurveyNumber;
    village : Text;
    district : Text;
    state : Text;
    areaHectares : Float;
    currentOwnerName : Text;
    currentOwnerAadhaar : Common.AadhaarNumber;
    declaredValue : Nat;
    fraudRisk : Common.FraudRisk;
    status : Common.ParcelStatus;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
    ownershipHistory : [OwnershipRecord];
  };

  public type CreateLandParcelInput = {
    surveyNumber : Common.SurveyNumber;
    village : Text;
    district : Text;
    state : Text;
    areaHectares : Float;
    ownerName : Text;
    ownerAadhaar : Common.AadhaarNumber;
    declaredValue : Nat;
  };

  public type UpdateLandParcelInput = {
    id : Nat;
    village : ?Text;
    district : ?Text;
    state : ?Text;
    areaHectares : ?Float;
    declaredValue : ?Nat;
    status : ?Common.ParcelStatus;
  };
};
