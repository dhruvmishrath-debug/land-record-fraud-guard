import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UpdateDisputeInput {
    status: DisputeStatus;
    resolutionNotes: string;
    assignedOfficerId?: OfficerId;
    disputeId: bigint;
}
export type Timestamp = bigint;
export interface OwnershipRecord {
    ownerName: string;
    aadhaar: AadhaarNumber;
    toDate?: Timestamp;
    notes: string;
    fromDate: Timestamp;
    transferredBy?: OfficerId;
}
export interface RegisterVerifierInput {
    officerId: string;
    name: string;
    email: string;
    department: string;
}
export interface Verifier {
    officerId: string;
    name: string;
    isActive: boolean;
    email: string;
    department: string;
    registeredAt: bigint;
}
export interface GovernanceStats {
    totalTransfers: bigint;
    totalDisputes: bigint;
    openDisputes: bigint;
    pendingTransfers: bigint;
    flaggedRecords: bigint;
    totalRecords: bigint;
}
export type SurveyNumber = string;
export interface TransferRequest {
    id: bigint;
    status: TransferStatus;
    verifierNotes: string;
    toOwnerAadhaar: AadhaarNumber;
    transferReason: string;
    surveyNumber: SurveyNumber;
    fromOwnerAadhaar: AadhaarNumber;
    toOwnerName: string;
    fromOwnerName: string;
    biometricConfirmed: boolean;
    verifierId?: OfficerId;
    requestedAt: Timestamp;
    resolvedAt?: Timestamp;
}
export interface ResolveTransferInput {
    approved: boolean;
    transferId: bigint;
    notes: string;
    verifierId: OfficerId;
}
export interface Dispute {
    id: bigint;
    status: DisputeStatus;
    filerName: string;
    surveyNumber: SurveyNumber;
    description: string;
    resolutionNotes: string;
    updatedAt: Timestamp;
    disputeType: DisputeType;
    filerContact: string;
    assignedOfficerId?: OfficerId;
    filedAt: Timestamp;
}
export interface CreateTransferInput {
    toOwnerAadhaar: AadhaarNumber;
    transferReason: string;
    surveyNumber: SurveyNumber;
    fromOwnerAadhaar: AadhaarNumber;
    toOwnerName: string;
    fromOwnerName: string;
    biometricConfirmed: boolean;
}
export interface CreateLandParcelInput {
    ownerName: string;
    areaHectares: number;
    surveyNumber: SurveyNumber;
    district: string;
    state: string;
    village: string;
    declaredValue: bigint;
    ownerAadhaar: AadhaarNumber;
}
export interface CreateDisputeInput {
    filerName: string;
    surveyNumber: SurveyNumber;
    description: string;
    disputeType: DisputeType;
    filerContact: string;
}
export type AadhaarNumber = string;
export interface Notification {
    id: bigint;
    notificationType: NotificationType;
    recipientPhone: string;
    deliveryStatus: DeliveryStatus;
    sentAt: Timestamp;
    message: string;
    recipientName: string;
}
export type OfficerId = string;
export interface LandParcel {
    id: bigint;
    status: ParcelStatus;
    currentOwnerName: string;
    currentOwnerAadhaar: AadhaarNumber;
    areaHectares: number;
    createdAt: Timestamp;
    surveyNumber: SurveyNumber;
    district: string;
    updatedAt: Timestamp;
    state: string;
    village: string;
    declaredValue: bigint;
    ownershipHistory: Array<OwnershipRecord>;
    fraudRisk: FraudRisk;
}
export interface AuditLog {
    id: bigint;
    action: AuditAction;
    description: string;
    actorId: string;
    entityId: bigint;
    timestamp: bigint;
    entityType: string;
}
export interface UpdateLandParcelInput {
    id: bigint;
    status?: ParcelStatus;
    areaHectares?: number;
    district?: string;
    state?: string;
    village?: string;
    declaredValue?: bigint;
}
export enum AuditAction {
    LandRecordCreated = "LandRecordCreated",
    VerifierRegistered = "VerifierRegistered",
    TransferRequested = "TransferRequested",
    TransferApproved = "TransferApproved",
    LandRecordUpdated = "LandRecordUpdated",
    TransferRejected = "TransferRejected",
    DisputeUpdated = "DisputeUpdated",
    FraudFlagUpdated = "FraudFlagUpdated",
    DisputeFiled = "DisputeFiled"
}
export enum DeliveryStatus {
    Sent = "Sent",
    Pending = "Pending"
}
export enum DisputeStatus {
    UnderReview = "UnderReview",
    Open = "Open",
    Resolved = "Resolved"
}
export enum DisputeType {
    BoundaryDispute = "BoundaryDispute",
    Other = "Other",
    OwnershipClaim = "OwnershipClaim",
    FraudSuspicion = "FraudSuspicion",
    DocumentForgery = "DocumentForgery"
}
export enum FraudRisk {
    Low = "Low",
    High = "High",
    Medium = "Medium"
}
export enum NotificationType {
    TransferApproved = "TransferApproved",
    TransferRejected = "TransferRejected",
    TransferInitiated = "TransferInitiated",
    FraudAlert = "FraudAlert",
    DisputeFiled = "DisputeFiled"
}
export enum ParcelStatus {
    Disputed = "Disputed",
    UnderTransfer = "UnderTransfer",
    Active = "Active",
    Frozen = "Frozen"
}
export enum TransferStatus {
    Approved = "Approved",
    Rejected = "Rejected",
    Pending = "Pending"
}
export interface backendInterface {
    createLandRecord(input: CreateLandParcelInput): Promise<LandParcel>;
    fileDispute(input: CreateDisputeInput): Promise<Dispute>;
    getDispute(id: bigint): Promise<Dispute | null>;
    getGovernanceStats(): Promise<GovernanceStats>;
    getLandRecord(id: bigint): Promise<LandParcel | null>;
    getOwnershipHistory(id: bigint): Promise<Array<OwnershipRecord> | null>;
    getRecentActivity(limit: bigint): Promise<Array<AuditLog>>;
    getTransferRequest(id: bigint): Promise<TransferRequest | null>;
    getVerifier(officerId: string): Promise<Verifier | null>;
    listDisputes(): Promise<Array<Dispute>>;
    listLandRecords(): Promise<Array<LandParcel>>;
    listNotifications(): Promise<Array<Notification>>;
    listPendingTransfers(): Promise<Array<TransferRequest>>;
    listTransferRequests(): Promise<Array<TransferRequest>>;
    listVerifiers(): Promise<Array<Verifier>>;
    registerVerifier(input: RegisterVerifierInput): Promise<Verifier>;
    requestTransfer(input: CreateTransferInput): Promise<TransferRequest>;
    resolveTransfer(input: ResolveTransferInput): Promise<TransferRequest | null>;
    searchByOwnerName(ownerName: string): Promise<Array<LandParcel>>;
    searchBySurveyNumber(surveyNumber: string): Promise<Array<LandParcel>>;
    setVerifierActive(officerId: string, active: boolean): Promise<Verifier | null>;
    updateDisputeStatus(input: UpdateDisputeInput): Promise<Dispute | null>;
    updateLandRecord(input: UpdateLandParcelInput): Promise<LandParcel | null>;
}
