import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import {
  useRequestTransfer,
  useSearchBySurveyNumber,
} from "../hooks/useBackend";
import type { CreateTransferInput } from "../types";
import { FraudRisk } from "../types";

type FormState = {
  surveyNumber: string;
  fromOwnerName: string;
  fromOwnerAadhaar: string;
  toOwnerName: string;
  toOwnerAadhaar: string;
  transferReason: string;
  biometricConfirmed: boolean;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

function FraudWarning({ risk }: { risk: FraudRisk }) {
  if (risk === FraudRisk.Low) return null;
  const isHigh = risk === FraudRisk.High;
  return (
    <Alert
      className={
        isHigh
          ? "border-red-300 bg-red-50 text-red-900"
          : "border-amber-300 bg-amber-50 text-amber-900"
      }
      data-ocid="new_transfer.fraud_warning"
    >
      <AlertTriangle
        className={`h-4 w-4 ${isHigh ? "text-red-600" : "text-amber-600"}`}
      />
      <AlertTitle className="font-semibold text-sm">
        {isHigh ? "High Fraud Risk Detected" : "Medium Fraud Risk Detected"}
      </AlertTitle>
      <AlertDescription className="text-xs mt-1">
        {isHigh
          ? "This land parcel has been flagged with HIGH fraud risk. Please verify all documents thoroughly before proceeding. Consider consulting a senior official."
          : "This land parcel has a MEDIUM fraud risk score. Review the ownership history carefully and ensure all identity documents are authentic."}
      </AlertDescription>
    </Alert>
  );
}

export default function NewTransferPage() {
  const navigate = useNavigate();
  const { mutateAsync: requestTransfer, isPending } = useRequestTransfer();

  const [form, setForm] = useState<FormState>({
    surveyNumber: "",
    fromOwnerName: "",
    fromOwnerAadhaar: "",
    toOwnerName: "",
    toOwnerAadhaar: "",
    transferReason: "",
    biometricConfirmed: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [debouncedSurvey, setDebouncedSurvey] = useState("");

  // Debounce survey number lookup
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSurvey(form.surveyNumber), 500);
    return () => clearTimeout(t);
  }, [form.surveyNumber]);

  const { data: matchedParcels } = useSearchBySurveyNumber(debouncedSurvey);
  const matchedParcel = matchedParcels?.[0];
  const fraudRisk = matchedParcel?.fraudRisk;

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.surveyNumber.trim())
      newErrors.surveyNumber = "Survey number is required";
    if (!form.fromOwnerName.trim())
      newErrors.fromOwnerName = "Current owner name is required";
    if (!form.fromOwnerAadhaar.trim() || form.fromOwnerAadhaar.length !== 12)
      newErrors.fromOwnerAadhaar = "Valid 12-digit Aadhaar required";
    if (!form.toOwnerName.trim())
      newErrors.toOwnerName = "New owner name is required";
    if (!form.toOwnerAadhaar.trim() || form.toOwnerAadhaar.length !== 12)
      newErrors.toOwnerAadhaar = "Valid 12-digit Aadhaar required";
    if (!form.transferReason.trim())
      newErrors.transferReason = "Transfer reason is required";
    if (!form.biometricConfirmed)
      newErrors.biometricConfirmed = "Biometric confirmation required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const input: CreateTransferInput = {
        surveyNumber: form.surveyNumber,
        fromOwnerName: form.fromOwnerName,
        fromOwnerAadhaar: form.fromOwnerAadhaar,
        toOwnerName: form.toOwnerName,
        toOwnerAadhaar: form.toOwnerAadhaar,
        transferReason: form.transferReason,
        biometricConfirmed: form.biometricConfirmed,
      };
      await requestTransfer(input);
      toast.success("Transfer request submitted successfully");
      navigate({ to: "/transfers" });
    } catch {
      toast.error("Failed to submit transfer request");
    }
  };

  const update = (field: keyof FormState, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <Layout>
      <div
        className="space-y-6 max-w-2xl mx-auto"
        data-ocid="new_transfer.page"
      >
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link to="/transfers">
            <Button
              variant="ghost"
              size="sm"
              className="gap-2"
              data-ocid="new_transfer.back_button"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              New Transfer Request
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Submit a land ownership transfer with identity verification
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Land Information */}
          <Card data-ocid="new_transfer.land_info.card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4" />
                Land Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="surveyNumber" className="text-xs font-medium">
                  Survey Number *
                </Label>
                <Input
                  id="surveyNumber"
                  placeholder="e.g. RJ-501/A"
                  value={form.surveyNumber}
                  onChange={(e) => update("surveyNumber", e.target.value)}
                  className="h-9 text-sm"
                  data-ocid="new_transfer.survey_number.input"
                />
                {errors.surveyNumber && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="new_transfer.survey_number.field_error"
                  >
                    {errors.surveyNumber}
                  </p>
                )}
                {matchedParcel && (
                  <p className="text-xs text-muted-foreground">
                    Found:{" "}
                    <span className="font-medium text-foreground">
                      {matchedParcel.village}, {matchedParcel.district},{" "}
                      {matchedParcel.state}
                    </span>
                    {" · "}
                    Current owner:{" "}
                    <span className="font-medium text-foreground">
                      {matchedParcel.currentOwnerName}
                    </span>
                  </p>
                )}
              </div>

              {/* Fraud warning appears here, right after survey lookup */}
              {fraudRisk && fraudRisk !== FraudRisk.Low && (
                <FraudWarning risk={fraudRisk} />
              )}

              <div className="space-y-1.5">
                <Label htmlFor="transferReason" className="text-xs font-medium">
                  Reason for Transfer *
                </Label>
                <Input
                  id="transferReason"
                  placeholder="e.g. Sale of land, Inheritance, Gift deed"
                  value={form.transferReason}
                  onChange={(e) => update("transferReason", e.target.value)}
                  className="h-9 text-sm"
                  data-ocid="new_transfer.transfer_reason.input"
                />
                {errors.transferReason && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="new_transfer.transfer_reason.field_error"
                  >
                    {errors.transferReason}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Owner Details */}
          <Card data-ocid="new_transfer.owner_details.card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                Owner Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Current Owner */}
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border pb-2">
                    Current Owner (Seller)
                  </p>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Full Name *</Label>
                    <Input
                      placeholder="e.g. Suresh Singh"
                      value={form.fromOwnerName}
                      onChange={(e) => update("fromOwnerName", e.target.value)}
                      className="h-9 text-sm"
                      data-ocid="new_transfer.from_owner_name.input"
                    />
                    {errors.fromOwnerName && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="new_transfer.from_owner_name.field_error"
                      >
                        {errors.fromOwnerName}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Aadhaar Number *
                    </Label>
                    <Input
                      placeholder="12-digit Aadhaar"
                      value={form.fromOwnerAadhaar}
                      onChange={(e) =>
                        update(
                          "fromOwnerAadhaar",
                          e.target.value.replace(/\D/g, "").slice(0, 12),
                        )
                      }
                      className="h-9 text-sm font-mono"
                      data-ocid="new_transfer.from_aadhaar.input"
                    />
                    {errors.fromOwnerAadhaar && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="new_transfer.from_aadhaar.field_error"
                      >
                        {errors.fromOwnerAadhaar}
                      </p>
                    )}
                  </div>
                </div>

                {/* New Owner */}
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-border pb-2">
                    Proposed New Owner (Buyer)
                  </p>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Full Name *</Label>
                    <Input
                      placeholder="e.g. Anil Kumar"
                      value={form.toOwnerName}
                      onChange={(e) => update("toOwnerName", e.target.value)}
                      className="h-9 text-sm"
                      data-ocid="new_transfer.to_owner_name.input"
                    />
                    {errors.toOwnerName && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="new_transfer.to_owner_name.field_error"
                      >
                        {errors.toOwnerName}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">
                      Aadhaar Number *
                    </Label>
                    <Input
                      placeholder="12-digit Aadhaar"
                      value={form.toOwnerAadhaar}
                      onChange={(e) =>
                        update(
                          "toOwnerAadhaar",
                          e.target.value.replace(/\D/g, "").slice(0, 12),
                        )
                      }
                      className="h-9 text-sm font-mono"
                      data-ocid="new_transfer.to_aadhaar.input"
                    />
                    {errors.toOwnerAadhaar && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="new_transfer.to_aadhaar.field_error"
                      >
                        {errors.toOwnerAadhaar}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Biometric Verification */}
          <Card data-ocid="new_transfer.biometric.card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                Identity Verification
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-3 p-4 bg-muted/40 rounded-lg border border-border">
                <Checkbox
                  id="biometric"
                  checked={form.biometricConfirmed}
                  onCheckedChange={(checked) =>
                    update("biometricConfirmed", !!checked)
                  }
                  className="mt-0.5"
                  data-ocid="new_transfer.biometric.checkbox"
                />
                <div className="space-y-1">
                  <Label
                    htmlFor="biometric"
                    className="text-sm font-medium cursor-pointer"
                  >
                    Biometric Confirmation
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    I confirm that both parties have provided valid biometric
                    authentication (fingerprint/iris scan) at the registered
                    service center. This constitutes a legal declaration under
                    the Registration Act.
                  </p>
                  {errors.biometricConfirmed && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="new_transfer.biometric.field_error"
                    >
                      {errors.biometricConfirmed}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex gap-3 justify-end pb-6">
            <Link to="/transfers">
              <Button
                variant="outline"
                type="button"
                data-ocid="new_transfer.cancel_button"
              >
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={isPending}
              data-ocid="new_transfer.submit_button"
            >
              {isPending ? "Submitting..." : "Submit Transfer Request"}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
