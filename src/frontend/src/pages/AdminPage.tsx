import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  FilePlus,
  MapPin,
  Pencil,
  Settings,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FraudBadge } from "../components/FraudBadge";
import { Layout } from "../components/Layout";
import { useRole } from "../context/RoleContext";
import {
  useCreateLandRecord,
  useListLandRecords,
  useListVerifiers,
  useRegisterVerifier,
  useSetVerifierActive,
  useUpdateLandRecord,
} from "../hooks/useBackend";
import type {
  CreateLandParcelInput,
  LandParcel,
  RegisterVerifierInput,
  UpdateLandParcelInput,
  Verifier,
} from "../types";

// ─── Add Record Dialog ──────────────────────────────────────────────────────────

type AddRecordFormValues = {
  surveyNumber: string;
  village: string;
  district: string;
  state: string;
  areaHectares: string;
  ownerName: string;
  ownerAadhaar: string;
  declaredValue: string;
};

function AddRecordDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { mutateAsync: createRecord, isPending } = useCreateLandRecord();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddRecordFormValues>({
    defaultValues: {
      state: "Uttar Pradesh",
    },
  });

  const onSubmit = async (data: AddRecordFormValues) => {
    try {
      const input: CreateLandParcelInput = {
        surveyNumber: data.surveyNumber.trim(),
        ownerName: data.ownerName.trim(),
        ownerAadhaar: data.ownerAadhaar.trim(),
        village: data.village.trim(),
        district: data.district.trim(),
        state: data.state.trim(),
        areaHectares: Number.parseFloat(data.areaHectares) || 0,
        declaredValue: BigInt(Math.round(Number(data.declaredValue)) || 0),
      };
      await createRecord(input);
      toast.success("Land record created successfully");
      reset({ state: "Uttar Pradesh" });
      onOpenChange(false);
    } catch {
      toast.error("Failed to create land record. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-xl max-h-[90vh] overflow-y-auto"
        data-ocid="admin.add_record.dialog"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <FilePlus className="w-4 h-4" />
            Add New Land Record
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Survey Number */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                Survey Number <span className="text-destructive">*</span>
              </Label>
              <Input
                placeholder="e.g. UP-1201/A"
                className="h-9 text-sm"
                data-ocid="admin.survey_number.input"
                {...register("surveyNumber", {
                  required: "Survey number is required",
                })}
              />
              {errors.surveyNumber && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="admin.survey_number.field_error"
                >
                  {errors.surveyNumber.message}
                </p>
              )}
            </div>

            {/* Owner Name */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                Owner Name <span className="text-destructive">*</span>
              </Label>
              <Input
                placeholder="e.g. Ramesh Kumar Yadav"
                className="h-9 text-sm"
                data-ocid="admin.owner_name.input"
                {...register("ownerName", {
                  required: "Owner name is required",
                })}
              />
              {errors.ownerName && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="admin.owner_name.field_error"
                >
                  {errors.ownerName.message}
                </p>
              )}
            </div>

            {/* Owner Aadhaar */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                Owner Aadhaar <span className="text-destructive">*</span>
              </Label>
              <Input
                placeholder="12-digit Aadhaar number"
                className="h-9 text-sm"
                data-ocid="admin.owner_aadhaar.input"
                {...register("ownerAadhaar", {
                  required: "Aadhaar number is required",
                  pattern: {
                    value: /^\d{12}$/,
                    message: "Aadhaar must be exactly 12 digits",
                  },
                })}
              />
              {errors.ownerAadhaar && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="admin.owner_aadhaar.field_error"
                >
                  {errors.ownerAadhaar.message}
                </p>
              )}
            </div>

            {/* Village */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                Village <span className="text-destructive">*</span>
              </Label>
              <Input
                placeholder="e.g. Ramnagar"
                className="h-9 text-sm"
                data-ocid="admin.village.input"
                {...register("village", { required: "Village is required" })}
              />
              {errors.village && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="admin.village.field_error"
                >
                  {errors.village.message}
                </p>
              )}
            </div>

            {/* District */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                District <span className="text-destructive">*</span>
              </Label>
              <Input
                placeholder="e.g. Varanasi"
                className="h-9 text-sm"
                data-ocid="admin.district.input"
                {...register("district", { required: "District is required" })}
              />
              {errors.district && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="admin.district.field_error"
                >
                  {errors.district.message}
                </p>
              )}
            </div>

            {/* State */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                State <span className="text-destructive">*</span>
              </Label>
              <Input
                placeholder="e.g. Uttar Pradesh"
                className="h-9 text-sm"
                data-ocid="admin.state.input"
                {...register("state", { required: "State is required" })}
              />
              {errors.state && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="admin.state.field_error"
                >
                  {errors.state.message}
                </p>
              )}
            </div>

            {/* Area */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                Area (Hectares) <span className="text-destructive">*</span>
              </Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 1.25"
                className="h-9 text-sm"
                data-ocid="admin.area.input"
                {...register("areaHectares", {
                  required: "Area is required",
                  min: { value: 0.01, message: "Area must be greater than 0" },
                })}
              />
              {errors.areaHectares && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="admin.area.field_error"
                >
                  {errors.areaHectares.message}
                </p>
              )}
            </div>

            {/* Declared Value */}
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">
                Declared Value (₹) <span className="text-destructive">*</span>
              </Label>
              <Input
                type="number"
                min="0"
                placeholder="e.g. 500000"
                className="h-9 text-sm"
                data-ocid="admin.declared_value.input"
                {...register("declaredValue", {
                  required: "Declared value is required",
                  min: { value: 1, message: "Value must be greater than 0" },
                })}
              />
              {errors.declaredValue && (
                <p
                  className="text-xs text-destructive"
                  data-ocid="admin.declared_value.field_error"
                >
                  {errors.declaredValue.message}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset({ state: "Uttar Pradesh" });
                onOpenChange(false);
              }}
              data-ocid="admin.add_record.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              data-ocid="admin.add_record.submit_button"
            >
              {isPending ? "Creating..." : "Create Record"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Record Dialog ─────────────────────────────────────────────────────────

type EditRecordFormValues = {
  village: string;
  district: string;
  state: string;
  areaHectares: string;
  declaredValue: string;
};

function EditRecordDialog({
  record,
  onClose,
}: {
  record: LandParcel | null;
  onClose: () => void;
}) {
  const { mutateAsync: updateRecord, isPending } = useUpdateLandRecord();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditRecordFormValues>({
    values: record
      ? {
          village: record.village,
          district: record.district,
          state: record.state,
          areaHectares: String(record.areaHectares),
          declaredValue: String(record.declaredValue),
        }
      : undefined,
  });

  const onSubmit = async (data: EditRecordFormValues) => {
    if (!record) return;
    try {
      const input: UpdateLandParcelInput = {
        id: record.id,
        village: data.village.trim() || undefined,
        district: data.district.trim() || undefined,
        state: data.state.trim() || undefined,
        areaHectares: Number.parseFloat(data.areaHectares) || undefined,
        declaredValue:
          BigInt(Math.round(Number(data.declaredValue)) || 0) || undefined,
      };
      await updateRecord(input);
      toast.success(`Record ${record.surveyNumber} updated successfully`);
      onClose();
    } catch {
      toast.error("Failed to update record. Please try again.");
    }
  };

  return (
    <Dialog open={!!record} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-xl max-h-[90vh] overflow-y-auto"
        data-ocid="admin.edit_record.dialog"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Pencil className="w-4 h-4" />
            Edit Land Record
            {record && (
              <span className="font-mono text-sm text-muted-foreground ml-1">
                ({record.surveyNumber})
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        {record && (
          <>
            {/* Read-only info */}
            <div className="grid grid-cols-2 gap-3 p-3 bg-muted/30 rounded-lg border border-border/50 text-sm">
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">
                  Current Owner
                </p>
                <p className="font-medium text-foreground truncate">
                  {record.currentOwnerName}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">
                  Fraud Risk
                </p>
                <FraudBadge risk={record.fraudRisk} />
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Village */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Village</Label>
                  <Input
                    className="h-9 text-sm"
                    data-ocid="admin.edit_village.input"
                    {...register("village", {
                      required: "Village is required",
                    })}
                  />
                  {errors.village && (
                    <p className="text-xs text-destructive">
                      {errors.village.message}
                    </p>
                  )}
                </div>

                {/* District */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">District</Label>
                  <Input
                    className="h-9 text-sm"
                    data-ocid="admin.edit_district.input"
                    {...register("district", {
                      required: "District is required",
                    })}
                  />
                  {errors.district && (
                    <p className="text-xs text-destructive">
                      {errors.district.message}
                    </p>
                  )}
                </div>

                {/* State */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">State</Label>
                  <Input
                    className="h-9 text-sm"
                    data-ocid="admin.edit_state.input"
                    {...register("state", { required: "State is required" })}
                  />
                  {errors.state && (
                    <p className="text-xs text-destructive">
                      {errors.state.message}
                    </p>
                  )}
                </div>

                {/* Area */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Area (Hectares)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    className="h-9 text-sm"
                    data-ocid="admin.edit_area.input"
                    {...register("areaHectares", {
                      required: "Area is required",
                      min: {
                        value: 0.01,
                        message: "Area must be greater than 0",
                      },
                    })}
                  />
                  {errors.areaHectares && (
                    <p className="text-xs text-destructive">
                      {errors.areaHectares.message}
                    </p>
                  )}
                </div>

                {/* Declared Value */}
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs font-medium">
                    Declared Value (₹)
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    className="h-9 text-sm"
                    data-ocid="admin.edit_declared_value.input"
                    {...register("declaredValue", {
                      required: "Declared value is required",
                    })}
                  />
                  {errors.declaredValue && (
                    <p className="text-xs text-destructive">
                      {errors.declaredValue.message}
                    </p>
                  )}
                </div>
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  data-ocid="admin.edit_record.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isPending}
                  data-ocid="admin.edit_record.submit_button"
                >
                  {isPending ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ─── Register Verifier Dialog ───────────────────────────────────────────────────

function RegisterVerifierDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { mutateAsync: registerVerifier, isPending } = useRegisterVerifier();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterVerifierInput>();

  const onSubmit = async (data: RegisterVerifierInput) => {
    try {
      await registerVerifier(data);
      toast.success(`${data.name} registered as verifier`);
      reset();
      onOpenChange(false);
    } catch {
      toast.error("Failed to register verifier. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-md"
        data-ocid="admin.register_verifier.dialog"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <UserPlus className="w-4 h-4" />
            Register New Verifier
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1">
          {/* Officer ID */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              Officer ID <span className="text-destructive">*</span>
            </Label>
            <Input
              placeholder="e.g. OFF-003"
              className="h-9 text-sm"
              data-ocid="admin.verifier_officer_id.input"
              {...register("officerId", {
                required: "Officer ID is required",
                pattern: {
                  value: /^[A-Z]{2,5}-\d{2,6}$/,
                  message: "Format: LETTERS-NUMBERS (e.g. OFF-003)",
                },
              })}
            />
            {errors.officerId && (
              <p
                className="text-xs text-destructive"
                data-ocid="admin.verifier_officer_id.field_error"
              >
                {errors.officerId.message}
              </p>
            )}
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              Full Name <span className="text-destructive">*</span>
            </Label>
            <Input
              placeholder="e.g. Supriya Devi"
              className="h-9 text-sm"
              data-ocid="admin.verifier_name.input"
              {...register("name", { required: "Name is required" })}
            />
            {errors.name && (
              <p
                className="text-xs text-destructive"
                data-ocid="admin.verifier_name.field_error"
              >
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              Email <span className="text-destructive">*</span>
            </Label>
            <Input
              type="email"
              placeholder="officer@gov.in"
              className="h-9 text-sm"
              data-ocid="admin.verifier_email.input"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address",
                },
              })}
            />
            {errors.email && (
              <p
                className="text-xs text-destructive"
                data-ocid="admin.verifier_email.field_error"
              >
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Department */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">
              Department <span className="text-destructive">*</span>
            </Label>
            <Input
              placeholder="e.g. Revenue Department"
              className="h-9 text-sm"
              data-ocid="admin.verifier_department.input"
              {...register("department", {
                required: "Department is required",
              })}
            />
            {errors.department && (
              <p
                className="text-xs text-destructive"
                data-ocid="admin.verifier_department.field_error"
              >
                {errors.department.message}
              </p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
              data-ocid="admin.register_verifier.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              data-ocid="admin.register_verifier.submit_button"
            >
              {isPending ? "Registering..." : "Register Verifier"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Land Records Tab ──────────────────────────────────────────────────────────

function LandRecordsTab() {
  const { data: records, isLoading } = useListLandRecords();
  const [addOpen, setAddOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<LandParcel | null>(null);

  return (
    <div className="space-y-4" data-ocid="admin.land_records.section">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {records?.length ?? 0} record{records?.length !== 1 ? "s" : ""} in
            the system
          </p>
        </div>
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => setAddOpen(true)}
          data-ocid="admin.add_record_open_modal_button"
        >
          <FilePlus className="w-4 h-4" />
          Add New Record
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        {isLoading ? (
          <div
            className="p-4 space-y-3"
            data-ocid="admin.land_records.loading_state"
          >
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : !records || records.length === 0 ? (
          <div
            className="text-center py-12 text-sm text-muted-foreground"
            data-ocid="admin.land_records.empty_state"
          >
            <MapPin className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="font-medium">No land records found</p>
            <p className="text-xs mt-1">
              Click "Add New Record" to create the first entry.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                    Survey No.
                  </th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Owner
                  </th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Location
                  </th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                    Area (ha)
                  </th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                    Value (₹)
                  </th>
                  <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Risk
                  </th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {records.map((rec, i) => (
                  <tr
                    key={rec.id.toString()}
                    className="hover:bg-muted/20 transition-colors"
                    data-ocid={`admin.land_record.item.${i + 1}`}
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {rec.surveyNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground truncate max-w-[160px]">
                        {rec.currentOwnerName}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono">
                        ****{rec.currentOwnerAadhaar.slice(-4)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-foreground">
                        {rec.village}, {rec.district}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {rec.state}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm">
                      {rec.areaHectares.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm whitespace-nowrap">
                      ₹{Number(rec.declaredValue).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <FraudBadge risk={rec.fraudRisk} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 gap-1 text-xs"
                        onClick={() => setEditRecord(rec)}
                        data-ocid={`admin.edit_record.edit_button.${i + 1}`}
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddRecordDialog open={addOpen} onOpenChange={setAddOpen} />
      <EditRecordDialog
        record={editRecord}
        onClose={() => setEditRecord(null)}
      />
    </div>
  );
}

// ─── Verifiers Tab ─────────────────────────────────────────────────────────────

function VerifiersTab() {
  const { data: verifiers, isLoading } = useListVerifiers();
  const { mutateAsync: setActive } = useSetVerifierActive();
  const [registerOpen, setRegisterOpen] = useState(false);

  const handleToggle = async (
    officerId: string,
    active: boolean,
    name: string,
  ) => {
    try {
      await setActive({ officerId, active });
      toast.success(`${name} is now ${active ? "active" : "inactive"}`);
    } catch {
      toast.error("Failed to update verifier status");
    }
  };

  return (
    <div className="space-y-4" data-ocid="admin.verifiers.section">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {verifiers?.length ?? 0} verifier
          {verifiers?.length !== 1 ? "s" : ""} registered
        </p>
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => setRegisterOpen(true)}
          data-ocid="admin.register_verifier_open_modal_button"
        >
          <UserPlus className="w-4 h-4" />
          Register Verifier
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        {isLoading ? (
          <div
            className="p-4 space-y-3"
            data-ocid="admin.verifiers.loading_state"
          >
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : !verifiers || verifiers.length === 0 ? (
          <div
            className="text-center py-12 text-sm text-muted-foreground"
            data-ocid="admin.verifiers.empty_state"
          >
            <UserCheck className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="font-medium">No verifiers registered</p>
            <p className="text-xs mt-1">
              Register an officer to start approving transfers.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                    Officer ID
                  </th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Name
                  </th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Email
                  </th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Department
                  </th>
                  <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Status
                  </th>
                  <th className="text-center px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Active
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(verifiers as Verifier[]).map((v, i) => (
                  <tr
                    key={v.officerId}
                    className="hover:bg-muted/20 transition-colors"
                    data-ocid={`admin.verifier.item.${i + 1}`}
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {v.officerId}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{v.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-muted-foreground text-xs">{v.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-foreground">{v.department}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge
                        variant="outline"
                        className={
                          v.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "text-muted-foreground"
                        }
                      >
                        {v.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Switch
                        checked={v.isActive}
                        onCheckedChange={(checked) =>
                          handleToggle(v.officerId, checked, v.name)
                        }
                        aria-label={`Toggle active status for ${v.name}`}
                        data-ocid={`admin.verifier_toggle.${i + 1}`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <RegisterVerifierDialog
        open={registerOpen}
        onOpenChange={setRegisterOpen}
      />
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const { currentUser } = useRole();

  if (currentUser.role !== "Admin") {
    return (
      <Layout>
        <div
          className="flex flex-col items-center justify-center py-24 text-center"
          data-ocid="admin.access_denied"
        >
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-destructive/60" />
          </div>
          <h2 className="text-xl font-display font-bold text-foreground">
            Access Restricted
          </h2>
          <p className="text-sm text-muted-foreground mt-2 mb-6 max-w-xs">
            This panel is only available to system Administrators. Please
            contact your administrator if you need access.
          </p>
          <Link to="/">
            <Button size="sm" data-ocid="admin.access_denied.back_button">
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6" data-ocid="admin.page">
        {/* Page Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Settings className="w-4 h-4 text-primary" />
              </div>
              Admin Management Panel
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage land records, verifier officials, and system configuration
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold text-primary">
              Administrator
            </span>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="land-records" data-ocid="admin.tabs">
          <TabsList className="h-10" data-ocid="admin.tabs.tab_list">
            <TabsTrigger
              value="land-records"
              className="gap-2"
              data-ocid="admin.land_records.tab"
            >
              <MapPin className="w-3.5 h-3.5" />
              Land Records
            </TabsTrigger>
            <TabsTrigger
              value="verifiers"
              className="gap-2"
              data-ocid="admin.verifiers.tab"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Verifier Officials
            </TabsTrigger>
          </TabsList>

          <TabsContent value="land-records" className="mt-5">
            <LandRecordsTab />
          </TabsContent>

          <TabsContent value="verifiers" className="mt-5">
            <VerifiersTab />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
