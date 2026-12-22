"use client";

import { useState } from "react";
import { Home, IdCard, Image, Settings, User, Video } from "lucide-react";

import FrameDesign from "./design/frameDesign";
import LogoDesign from "./design/logoDesign";
import LevelDesign from "./design/levelDesign";
import ShapeDesign from "./design/shapeDesign";
import PDFQR from "./features/pdfQR";
import TextQR from "./features/textQR";
import WebsiteQR from "./features/websiteQR";

import {
  MorphingNav,
  type MorphingNavItem,
} from "@/components/ui/morphing-nav";

const ITEMS: MorphingNavItem[] = [
  { value: "website", label: "Website", icon: Home },
  { value: "text", label: "Text", icon: User },
  { value: "pdf", label: "PDF", icon: Settings },
  { value: "images", label: "Images", icon: Image },
  { value: "vCardPlus", label: "vCard Plus", icon: IdCard },
  { value: "video", label: "Video", icon: Video },
];

const DESIGN_TABS: MorphingNavItem[] = [
  { value: "frame", label: "Frame" },
  { value: "shape", label: "Shape" },
  { value: "logo", label: "Logo" },
  { value: "levels", label: "Levels" },
];

const FEATURE_CONTENT: Record<string, React.ReactNode> = {
  website: <WebsiteQR />,
  text: <TextQR />,
  pdf: <PDFQR />,
};

const DESIGN_CONTENT: Record<string, React.ReactNode> = {
  frame: <FrameDesign />,
  shape: <ShapeDesign />,
  logo: <LogoDesign />,
  levels: <LevelDesign />,
};

export default function QRCodeGenerator() {
  const [active, setActive] = useState("website");
  const [activeDesign, setActiveDesign] = useState("frame");

  return (
    <div className="border mx-auto bg-accent flex flex-col p-2 w-full gap-2">
      <div className="border bg-background">
        <MorphingNav
          items={ITEMS}
          value={active}
          onValueChange={setActive}
          aria-label="Features"
        />
      </div>
      <div className="flex flex-col lg:flex-row gap-2 border bg-background p-2">
        <div className="flex flex-col w-full lg:w-3/4 gap-4 bg-background">
          <div className="flex flex-col text-start">
            <div className="flex flex-row items-center gap-2">
              <p className="font-bold">1.</p>
              <p className="font-bold">Complete the Content</p>
            </div>
            {FEATURE_CONTENT[active] ?? (
              <div>
                {ITEMS.find((item) => item.value === active)?.label ?? active}
              </div>
            )}
          </div>
          <div className="flex flex-col text-start">
            <div className="flex flex-row items-center gap-2">
              <p className="font-bold">2.</p>
              <p className="font-bold">Design your QR</p>
            </div>
            <MorphingNav
              items={DESIGN_TABS}
              value={activeDesign}
              onValueChange={setActiveDesign}
              compact
              aria-label="Designs"
            />
            <div className="p-2">{DESIGN_CONTENT[activeDesign]}</div>
          </div>
        </div>
        <div className="border w-full lg:w-1/4 bg-accent p-2 lg:sticky lg:top-20 lg:self-start h-full">
          The QR display which will be here always no matter the tab
        </div>
      </div>
    </div>
  );
}
