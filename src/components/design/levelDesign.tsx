"use client";

import { cn } from "@/lib/utils";
import type { ErrorCorrectionStyle, QRDesignOptions } from "@/lib/types";

export type LevelDesignProps = {
  value: QRDesignOptions;
  onChange: (patch: Partial<QRDesignOptions>) => void;
};

const LEVELS: {
  value: ErrorCorrectionStyle;
  title: string;
  recovery: string;
  description: string;
}[] = [
  {
    value: "L",
    title: "Low",
    recovery: "~7%",
    description: "Smallest and simplest pattern. Best for clean digital links.",
  },
  {
    value: "M",
    title: "Medium",
    recovery: "~15%",
    description: "Good balance of density and error recovery.",
  },
  {
    value: "Q",
    title: "Quartile",
    recovery: "~25%",
    description: "Recommended default for printed codes and small logos.",
  },
  {
    value: "H",
    title: "High",
    recovery: "~30%",
    description: "Maximum resilience. Best when adding a large logo.",
  },
];

export default function LevelDesign({ value, onChange }: LevelDesignProps) {
  const showLogoTip =
    Boolean(value.logo) &&
    (value.errorCorrectionLevel === "L" || value.errorCorrectionLevel === "M");

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex flex-col gap-1">
        <p className="font-medium text-foreground">Error correction level</p>
        <p className="text-xs text-muted-foreground">
          Higher levels make the QR code more resilient to damage or logos, at
          the cost of a denser pattern.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Error correction level"
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
      >
        {LEVELS.map((level) => {
          const active = value.errorCorrectionLevel === level.value;
          return (
            <button
              key={level.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange({ errorCorrectionLevel: level.value })}
              className={cn(
                "flex cursor-pointer flex-col items-start gap-1.5 rounded-lg border p-3 text-left transition-colors outline-none",
                "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                  : "border-border bg-background",
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="flex size-7 items-center justify-center rounded-md bg-muted font-mono text-sm font-bold text-foreground">
                  {level.value}
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {level.recovery}
                </span>
              </div>
              <span className="font-medium text-foreground">{level.title}</span>
              <span className="text-xs text-muted-foreground">
                {level.description}
              </span>
            </button>
          );
        })}
      </div>

      {showLogoTip && (
        <p className="text-xs text-muted-foreground">
          Tip: You have a logo added. Switching to <strong>Q</strong> or{" "}
          <strong>H</strong> helps scanners read the code reliably.
        </p>
      )}
    </div>
  );
}
