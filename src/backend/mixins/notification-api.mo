import List "mo:core/List";
import NotifTypes "../types/notification";
import NotifLib "../lib/notification";

mixin (
  notifications : List.List<NotifTypes.Notification>,
) {
  public query func listNotifications() : async [NotifTypes.Notification] {
    NotifLib.listNotifications(notifications)
  };
};
