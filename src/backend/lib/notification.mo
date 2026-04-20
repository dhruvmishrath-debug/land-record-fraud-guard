import List "mo:core/List";
import NotifTypes "../types/notification";
import Common "../types/common";

module {
  public func addNotification(
    notifications : List.List<NotifTypes.Notification>,
    nextId : Nat,
    recipientName : Text,
    recipientPhone : Text,
    notifType : Common.NotificationType,
    message : Text,
    now : Common.Timestamp,
  ) : (NotifTypes.Notification, Nat) {
    let n : NotifTypes.Notification = {
      id = nextId;
      recipientName = recipientName;
      recipientPhone = recipientPhone;
      notificationType = notifType;
      message = message;
      deliveryStatus = #Sent;
      sentAt = now;
    };
    notifications.add(n);
    (n, nextId + 1)
  };

  public func listNotifications(
    notifications : List.List<NotifTypes.Notification>,
  ) : [NotifTypes.Notification] {
    notifications.toArray()
  };

  public func seedSampleNotifications(
    notifications : List.List<NotifTypes.Notification>,
    nextId : Nat,
    now : Common.Timestamp,
  ) : Nat {
    let day : Int = 24 * 60 * 60 * 1_000_000_000;

    let samples : [(Text, Text, Common.NotificationType, Text, Int)] = [
      (
        "Sunita Verma", "+91-9412345678",
        #TransferInitiated,
        "Dear Sunita Verma, a transfer request for your land parcel SR-2024-004 has been initiated. Please contact Revenue Office Barabanki if you did not authorize this.",
        10
      ),
      (
        "Savitri Devi Singh", "+91-9898765432",
        #TransferApproved,
        "Dear Savitri Devi Singh, your ownership of land parcel SR-2024-002 (Banshapur, Barabanki) has been confirmed. Transfer approved by Officer OFF-001.",
        305
      ),
      (
        "Phool Kumari Chauhan", "+91-9541236780",
        #TransferRejected,
        "Dear Phool Kumari Chauhan, the transfer request for land parcel SR-2024-008 has been rejected. Reason: Biometric confirmation missing.",
        38
      ),
      (
        "Kamla Devi", "+91-9876543210",
        #DisputeFiled,
        "Dear Kamla Devi, your dispute against land parcel SR-2024-004 has been registered (Dispute ID: D-001). You will be notified of updates.",
        20
      ),
      (
        "Revenue Department Admin", "+91-9000000001",
        #FraudAlert,
        "ALERT: Land parcel SR-2024-008 has been flagged HIGH risk. Multiple rapid transfers detected. Immediate review required.",
        5
      ),
    ];

    var id = nextId;
    for ((name, phone, notifType, msg, ageDays) in samples.values()) {
      let n : NotifTypes.Notification = {
        id = id;
        recipientName = name;
        recipientPhone = phone;
        notificationType = notifType;
        message = msg;
        deliveryStatus = #Sent;
        sentAt = now - (ageDays * day);
      };
      notifications.add(n);
      id += 1;
    };
    id
  };
};
