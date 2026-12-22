"use client";

import { Input } from "../ui/input";

export default function WebsiteQR() {
  return (
    <div className="flex flex-col text-sm p-2 gap-2">
      <p>Enter your website</p>
      <Input id="website" type="url" placeholder="http://example.com..." className="w-1/2"/>
    </div>
  );
}
