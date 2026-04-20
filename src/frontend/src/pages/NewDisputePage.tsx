import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Layout } from "../components/Layout";
import { useFileDispute } from "../hooks/useBackend";
import type { CreateDisputeInput } from "../types";
import { DisputeType } from "../types";

const DISPUTE_TYPE_LABELS: Record<DisputeType, string> = {
  [DisputeType.BoundaryDispute]: "Boundary Dispute",
  [DisputeType.OwnershipClaim]: "Ownership Claim",
  [DisputeType.FraudSuspicion]: "Fraud Suspicion",
  [DisputeType.DocumentForgery]: "Document Forgery",
  [DisputeType.Other]: "Other",
};

export default function NewDisputePage() {
  const navigate = useNavigate();
  const { mutateAsync: fileDispute, isPending } = useFileDispute();

  const [form, setForm] = useState({
    surveyNumber: "",
    filerName: "",
    filerContact: "",
    disputeType: "" as DisputeType | "",
    description: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof form, string>>
  >({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof typeof form, string>> = {};
    if (!form.surveyNumber.trim())
      newErrors.surveyNumber = "Survey number is required";
    if (!form.filerName.trim()) newErrors.filerName = "Your name is required";
    if (!form.filerContact.trim())
      newErrors.filerContact = "Contact information is required";
    if (!form.disputeType) newErrors.disputeType = "Select a dispute type";
    if (!form.description.trim() || form.description.length < 20)
      newErrors.description =
        "Please provide at least 20 characters of description";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const input: CreateDisputeInput = {
        surveyNumber: form.surveyNumber,
        filerName: form.filerName,
        filerContact: form.filerContact,
        disputeType: form.disputeType as DisputeType,
        description: form.description,
      };
      await fileDispute(input);
      toast.success(
        "Dispute filed successfully. Your case has been registered.",
      );
      navigate({ to: "/disputes" });
    } catch {
      toast.error("Failed to file dispute. Please try again.");
    }
  };

  const update = (field: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <Layout>
      <div className="space-y-6 max-w-2xl mx-auto" data-ocid="new_dispute.page">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link to="/disputes">
            <Button
              variant="ghost"
              size="sm"
              className="gap-2"
              data-ocid="new_dispute.back_button"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              File a Dispute
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Raise a complaint against a land record
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Land & Contact Info */}
          <Card data-ocid="new_dispute.info.card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileQuestion className="w-4 h-4" />
                Dispute Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Survey Number *</Label>
                  <Input
                    placeholder="e.g. RJ-501/A"
                    value={form.surveyNumber}
                    onChange={(e) => update("surveyNumber", e.target.value)}
                    className="h-9 text-sm"
                    data-ocid="new_dispute.survey_number.input"
                  />
                  {errors.surveyNumber && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="new_dispute.survey_number.field_error"
                    >
                      {errors.surveyNumber}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Dispute Type *</Label>
                  <Select
                    value={form.disputeType}
                    onValueChange={(v) => update("disputeType", v)}
                  >
                    <SelectTrigger
                      className="h-9 text-sm"
                      data-ocid="new_dispute.dispute_type.select"
                    >
                      <SelectValue placeholder="Select type..." />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(DISPUTE_TYPE_LABELS).map(
                        ([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                  {errors.disputeType && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="new_dispute.dispute_type.field_error"
                    >
                      {errors.disputeType}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    Your Full Name *
                  </Label>
                  <Input
                    placeholder="e.g. Ramesh Kumar"
                    value={form.filerName}
                    onChange={(e) => update("filerName", e.target.value)}
                    className="h-9 text-sm"
                    data-ocid="new_dispute.filer_name.input"
                  />
                  {errors.filerName && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="new_dispute.filer_name.field_error"
                    >
                      {errors.filerName}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">
                    Mobile / Contact *
                  </Label>
                  <Input
                    placeholder="e.g. +91 98765 43210"
                    value={form.filerContact}
                    onChange={(e) => update("filerContact", e.target.value)}
                    className="h-9 text-sm"
                    data-ocid="new_dispute.filer_contact.input"
                  />
                  {errors.filerContact && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="new_dispute.filer_contact.field_error"
                    >
                      {errors.filerContact}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">
                  Description of Dispute *
                </Label>
                <Textarea
                  placeholder="Describe the nature of the dispute in detail. Include relevant dates, supporting facts, and any witnesses if applicable."
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  rows={5}
                  className="text-sm resize-none"
                  data-ocid="new_dispute.description.textarea"
                />
                <p className="text-xs text-muted-foreground text-right">
                  {form.description.length} characters
                </p>
                {errors.description && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="new_dispute.description.field_error"
                  >
                    {errors.description}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Disclaimer */}
          <div className="p-3 bg-secondary/30 border border-secondary rounded-lg text-xs text-foreground">
            <strong>Note:</strong> Filing a false or frivolous dispute is a
            punishable offence under applicable laws. This complaint will be
            reviewed by an authorized government official.
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Link to="/disputes">
              <Button
                variant="outline"
                type="button"
                data-ocid="new_dispute.cancel_button"
              >
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={isPending}
              data-ocid="new_dispute.submit_button"
            >
              {isPending ? "Filing..." : "File Dispute"}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
