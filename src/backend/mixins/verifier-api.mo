import List "mo:core/List";
import Time "mo:core/Time";
import VerifierTypes "../types/verifier";
import VerifierLib "../lib/verifier";
import AuditTypes "../types/audit";
import AuditLib "../lib/audit";

mixin (
  verifiers : List.List<VerifierTypes.Verifier>,
  auditLogs : List.List<AuditTypes.AuditLog>,
  nextAuditId : { var value : Nat },
) {
  public shared ({ caller }) func registerVerifier(input : VerifierTypes.RegisterVerifierInput) : async VerifierTypes.Verifier {
    let now = Time.now();
    let v = VerifierLib.register(verifiers, input, now);
    let (_, newAuditId) = AuditLib.appendLog(
      auditLogs, nextAuditId.value,
      #VerifierRegistered, 0, "Verifier",
      caller.toText(),
      "Verifier registered: " # input.officerId # " (" # input.name # ")",
      now,
    );
    nextAuditId.value := newAuditId;
    v
  };

  public shared ({ caller }) func setVerifierActive(officerId : Text, active : Bool) : async ?VerifierTypes.Verifier {
    VerifierLib.setActive(verifiers, officerId, active)
  };

  public query func listVerifiers() : async [VerifierTypes.Verifier] {
    VerifierLib.listVerifiers(verifiers)
  };

  public query func getVerifier(officerId : Text) : async ?VerifierTypes.Verifier {
    VerifierLib.getVerifier(verifiers, officerId)
  };
};
