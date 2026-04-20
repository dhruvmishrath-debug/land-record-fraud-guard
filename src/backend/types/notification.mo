import Common "common";

module {
  public type Notification = {
    id : Nat;
    recipientName : Text;
    recipientPhone : Text;
    notificationType : Common.NotificationType;
    message : Text;
    deliveryStatus : Common.DeliveryStatus;
    sentAt : Common.Timestamp;
  };
};
