import List "mo:core/List";
import VerifierTypes "../types/verifier";

module {
  public func register(
    verifiers : List.List<VerifierTypes.Verifier>,
    input : VerifierTypes.RegisterVerifierInput,
    now : Int,
  ) : VerifierTypes.Verifier {
    let v : VerifierTypes.Verifier = {
      officerId = input.officerId;
      name = input.name;
      email = input.email;
      department = input.department;
      isActive = true;
      registeredAt = now;
    };
    verifiers.add(v);
    v
  };

  public func setActive(
    verifiers : List.List<VerifierTypes.Verifier>,
    officerId : Text,
    active : Bool,
  ) : ?VerifierTypes.Verifier {
    var result : ?VerifierTypes.Verifier = null;
    verifiers.mapInPlace(
      func(v) {
        if (v.officerId == officerId) {
          let updated : VerifierTypes.Verifier = { v with isActive = active };
          result := ?updated;
          updated
        } else { v }
      }
    );
    result
  };

  public func getVerifier(
    verifiers : List.List<VerifierTypes.Verifier>,
    officerId : Text,
  ) : ?VerifierTypes.Verifier {
    verifiers.find(func(v) { v.officerId == officerId })
  };

  public func listVerifiers(
    verifiers : List.List<VerifierTypes.Verifier>,
  ) : [VerifierTypes.Verifier] {
    verifiers.toArray()
  };

  public func isActiveVerifier(
    verifiers : List.List<VerifierTypes.Verifier>,
    officerId : Text,
  ) : Bool {
    switch (verifiers.find(func(v) { v.officerId == officerId })) {
      case (?v) v.isActive;
      case null false;
    }
  };

  public func seedSampleVerifiers(
    verifiers : List.List<VerifierTypes.Verifier>,
    now : Int,
  ) : () {
    let day : Int = 24 * 60 * 60 * 1_000_000_000;
    let samples : [(Text, Text, Text, Text, Int)] = [
      ("OFF-001", "Amit Sharma",       "amit.sharma@up.gov.in",      "Revenue Department, Barabanki", 400),
      ("OFF-002", "Priya Nath Pandey", "priya.pandey@up.gov.in",     "Revenue Department, Lucknow",   350),
      ("OFF-003", "Suresh Bahadur",    "suresh.bahadur@up.gov.in",   "Land Records Office, Lucknow",  300),
    ];
    for ((officerId, name, email, dept, ageDays) in samples.values()) {
      let v : VerifierTypes.Verifier = {
        officerId = officerId;
        name = name;
        email = email;
        department = dept;
        isActive = true;
        registeredAt = now - (ageDays * day);
      };
      verifiers.add(v);
    };
  };
};
