// Re-export all types from backend for convenience
export type {
  LandParcel,
  TransferRequest,
  Verifier,
  Dispute,
  Notification,
  AuditLog,
  OwnershipRecord,
  GovernanceStats,
  CreateLandParcelInput,
  CreateTransferInput,
  CreateDisputeInput,
  RegisterVerifierInput,
  ResolveTransferInput,
  UpdateDisputeInput,
  UpdateLandParcelInput,
  AadhaarNumber,
  OfficerId,
  SurveyNumber,
  Timestamp,
} from "../backend";

export {
  FraudRisk,
  TransferStatus,
  DisputeStatus,
  DisputeType,
  ParcelStatus,
  NotificationType,
  DeliveryStatus,
  AuditAction,
} from "../backend";

// App-level types
export type UserRole = "Citizen" | "Verifier" | "Admin";

export interface RoleUser {
  role: UserRole;
  name: string;
  officerId?: string;
}
