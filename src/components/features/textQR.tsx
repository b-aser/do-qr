"use client";

import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

export type TextQRProps = {
  value: string;
  onChange: (value: string) => void;
};

export default function TextQR({ value, onChange }: TextQRProps) {
  return (
    <div className="flex flex-col text-sm p-2 gap-2">
      <Label htmlFor="text">Message *</Label>
      <Textarea
        id="text"
        placeholder="Enter some text..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="resize-none"
      />
    </div>
  );
}
