import { Badge } from "@/components/ui/badge";
import type React from "react";
import { FraudRisk } from "../types";

interface FraudBadgeProps {
  risk: FraudRisk;
  className?: string;
}

const FRAUD_CONFIG: Record<
  FraudRisk,
  { label: string; style: React.CSSProperties }
> = {
  [FraudRisk.Low]: {
    label: "Low Risk",
    style: {
      background: "color-mix(in oklch, var(--chart-2) 15%, transparent)",
      color: "color-mix(in oklch, var(--chart-2) 80%, var(--foreground))",
      borderColor: "color-mix(in oklch, var(--chart-2) 30%, transparent)",
    },
  },
  [FraudRisk.Medium]: {
    label: "Medium Risk",
    style: {
      background: "color-mix(in oklch, var(--chart-4) 15%, transparent)",
      color: "color-mix(in oklch, var(--chart-4) 80%, var(--foreground))",
      borderColor: "color-mix(in oklch, var(--chart-4) 30%, transparent)",
    },
  },
  [FraudRisk.High]: {
    label: "High Risk",
    style: {
      background: "color-mix(in oklch, var(--destructive) 15%, transparent)",
      color: "color-mix(in oklch, var(--destructive) 80%, var(--foreground))",
      borderColor: "color-mix(in oklch, var(--destructive) 30%, transparent)",
    },
  },
};

export function FraudBadge({ risk, className = "" }: FraudBadgeProps) {
  const config = FRAUD_CONFIG[risk];
  return (
    <Badge
      variant="outline"
      className={`font-medium text-xs ${className}`}
      style={config.style}
    >
      {config.label}
    </Badge>
  );
}
