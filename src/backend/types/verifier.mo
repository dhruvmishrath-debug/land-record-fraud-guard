module {
  public type Verifier = {
    officerId : Text;
    name : Text;
    email : Text;
    department : Text;
    isActive : Bool;
    registeredAt : Int;
  };

  public type RegisterVerifierInput = {
    officerId : Text;
    name : Text;
    email : Text;
    department : Text;
  };
};
