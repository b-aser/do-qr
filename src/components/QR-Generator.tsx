"use client";

import { useState } from "react";
import { Home, IdCard, Image, Search, Settings, User, Video } from "lucide-react";

import {
  MorphingNav,
  type MorphingNavItem,
} from "@/components/ui/morphing-nav";
const ITEMS: MorphingNavItem[] = [
  { value: "website", label: "Website", icon: Home },
  { value: "text", label: "Text", icon: User },
  { value: "pdf", label: "pdf", icon: Settings },
  { value: "images", label: "Images", icon: Image },
  { value: "vCardPlus", label: "vCard Plus", icon: IdCard },
  { value: "video", label: "Video", icon: Video },
  { value: "images", label: "Images", icon: Search },
  // { value: "images", label: "Images", icon: Search },
];
export default function QRCodeGenerator() {
  const [active, setActive] = useState("home");
  return (
    <div className="border mx-auto bg-accent flex flex-col p-2 w-full">
      <div className="border bg-background">
        <MorphingNav
          items={ITEMS}
          value={active}
          onValueChange={setActive}
          aria-label="Sections"
        />
      </div>
      <div className="">asdf</div>
    </div>
  );
}
