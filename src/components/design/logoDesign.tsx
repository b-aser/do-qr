"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import type { QRDesignOptions } from "@/lib/types";

export type LogoDesignProps = {
  value: QRDesignOptions;
  onChange: (patch: Partial<QRDesignOptions>) => void;
};

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;

export default function LogoDesign({ value, onChange }: LogoDesignProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (PNG, JPG, SVG, or WebP).");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("Image is too large. Please choose a file under 2 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setError(null);
        onChange({ logo: reader.result });
      }
    };
    reader.onerror = () => {
      setError("Could not read the selected image.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    setError(null);
    onChange({ logo: undefined });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const logoPercent = Math.round(value.logoSize * 100);

  return (
    <div className="flex flex-col gap-5 text-sm">
      <div className="flex flex-col gap-2">
        <Label htmlFor="qr-logo-upload">Upload logo</Label>
        <input
          ref={fileInputRef}
          id="qr-logo-upload"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
        />

        {value.logo ? (
          <div className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-background p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value.logo}
              alt="Uploaded QR logo"
              className="size-16 rounded-md border bg-muted object-contain p-1"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer"
              >
                <ImagePlus className="size-4" />
                Change logo
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemove}
                className="cursor-pointer text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-4" />
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background px-4 py-6 text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ImagePlus className="size-6" />
            <span className="font-medium">Click to upload a logo</span>
            <span className="text-xs">PNG, JPG, SVG, or WebP (max 2 MB)</span>
          </button>
        )}

        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="qr-logo-size">Logo size</Label>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {logoPercent}%
          </span>
        </div>
        <Slider
          id="qr-logo-size"
          min={0.15}
          max={0.5}
          step={0.05}
          disabled={!value.logo}
          value={[value.logoSize]}
          onValueChange={(next) => {
            const nextValue = Array.isArray(next) ? next[0] : next;
            if (typeof nextValue === "number") {
              onChange({ logoSize: nextValue });
            }
          }}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Logos cover part of the QR code — use level <strong>Q</strong> or{" "}
        <strong>H</strong> in the <strong>Levels</strong> tab for reliable
        scanning.
      </p>
    </div>
  );
}
