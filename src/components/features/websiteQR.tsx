"use client";

import { Input } from "../ui/input";

export type WebsiteQRProps = {
  value: string;
  onChange: (value: string) => void;
};

export default function WebsiteQR({ value, onChange }: WebsiteQRProps) {
  return (
    <div className="flex flex-col text-sm p-2 gap-2">
      <label htmlFor="website">Enter your website</label>
      <Input
        id="website"
        type="url"
        placeholder="https://example.com"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full sm:w-1/2"
      />
    </div>
  );
}
