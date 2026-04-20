import List "mo:core/List";
import AuditTypes "../types/audit";

module {
  public func appendLog(
    logs : List.List<AuditTypes.AuditLog>,
    nextId : Nat,
    action : AuditTypes.AuditAction,
    entityId : Nat,
    entityType : Text,
    actorId : Text,
    description : Text,
    now : Int,
  ) : (AuditTypes.AuditLog, Nat) {
    let entry : AuditTypes.AuditLog = {
      id = nextId;
      action = action;
      entityId = entityId;
      entityType = entityType;
      actorId = actorId;
      description = description;
      timestamp = now;
    };
    logs.add(entry);
    (entry, nextId + 1)
  };

  public func listLogs(
    logs : List.List<AuditTypes.AuditLog>,
  ) : [AuditTypes.AuditLog] {
    logs.toArray()
  };

  public func recentLogs(
    logs : List.List<AuditTypes.AuditLog>,
    limit : Nat,
  ) : [AuditTypes.AuditLog] {
    let all = logs.toArray();
    let size = all.size();
    if (size == 0) { return [] };
    let sizeInt : Int = size.toInt();
    let start : Int = if (size > limit) sizeInt - limit.toInt() else 0;
    all.sliceToArray(start, sizeInt)
  };
};
