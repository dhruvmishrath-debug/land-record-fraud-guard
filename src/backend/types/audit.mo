module {
  public type AuditAction = {
    #LandRecordCreated;
    #LandRecordUpdated;
    #TransferRequested;
    #TransferApproved;
    #TransferRejected;
    #DisputeFiled;
    #DisputeUpdated;
    #VerifierRegistered;
    #FraudFlagUpdated;
  };

  public type AuditLog = {
    id : Nat;
    action : AuditAction;
    entityId : Nat;
    entityType : Text;
    actorId : Text;
    description : Text;
    timestamp : Int;
  };
};
