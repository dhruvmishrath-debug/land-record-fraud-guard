module {
  public type Timestamp = Int;
  public type SurveyNumber = Text;
  public type OfficerId = Text;
  public type AadhaarNumber = Text;

  public type FraudRisk = { #Low; #Medium; #High };

  public type ParcelStatus = { #Active; #UnderTransfer; #Disputed; #Frozen };

  public type TransferStatus = { #Pending; #Approved; #Rejected };

  public type DisputeStatus = { #Open; #UnderReview; #Resolved };

  public type DeliveryStatus = { #Sent; #Pending };

  public type NotificationType = { #TransferInitiated; #TransferApproved; #TransferRejected; #DisputeFiled; #FraudAlert };

  public type GovernanceStats = {
    totalRecords : Nat;
    pendingTransfers : Nat;
    flaggedRecords : Nat;
    openDisputes : Nat;
    totalTransfers : Nat;
    totalDisputes : Nat;
  };
};
