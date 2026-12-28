"use client";

import { useRef, useState } from "react";
import {
  ChevronDown,
  Clock,
  Home,
  IdCard,
  Image,
  Settings,
  User,
  Video,
} from "lucide-react";
import type { FileExtension } from "qr-code-styling";

import FrameDesign from "./design/frameDesign";
import LogoDesign from "./design/logoDesign";
import LevelDesign from "./design/levelDesign";
import ShapeDesign from "./design/shapeDesign";
import TextQR from "./features/textQR";
import WebsiteQR from "./features/websiteQR";
import QRPreview, { type QRPreviewHandle } from "./qr-preview";

import {
  MorphingNav,
  type MorphingNavItem,
} from "@/components/ui/morphing-nav";
import { Separator } from "./ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { buttonVariants } from "./ui/button";
import { cn } from "@/lib/utils";
import { buildQRPayload } from "@/lib/qr-payload";
import type { QRContent, QRDesignOptions } from "@/lib/types";

const ITEMS: MorphingNavItem[] = [
  { value: "website", label: "Website", icon: Home },
  { value: "text", label: "Text", icon: User },
  { value: "pdf", label: "PDF", icon: Settings },
  { value: "images", label: "Images", icon: Image },
  { value: "vCard", label: "vCard", icon: IdCard },
  { value: "video", label: "Video", icon: Video },
];

const DESIGN_TABS: MorphingNavItem[] = [
  { value: "frame", label: "Frame" },
  { value: "shape", label: "Shape" },
  { value: "logo", label: "Logo" },
  { value: "levels", label: "Levels" },
];

const DOWNLOAD_FORMATS: { label: string; extension: FileExtension }[] = [
  { label: "PNG", extension: "png" },
  { label: "SVG", extension: "svg" },
  { label: "JPEG", extension: "jpeg" },
  { label: "WebP", extension: "webp" },
];

const INITIAL_CONTENT: QRContent = {
  website: "",
  text: "",
  vCard: {
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  },
};

const DEFAULT_DESIGN: QRDesignOptions = {
  dotType: "square",
  cornerSquareType: "square",
  cornerDotType: "square",
  dotColor: "#000000",
  cornerSquareColor: "#000000",
  cornerDotColor: "#000000",
  backgroundColor: "#ffffff",
  logoSize: 0.4,
  errorCorrectionLevel: "Q",
  frame: "none",
};

export default function QRCodeGenerator() {
  const [active, setActive] = useState("website");
  const [activeDesign, setActiveDesign] = useState("shape");
  const [content, setContent] = useState<QRContent>(INITIAL_CONTENT);
  const [design, setDesign] = useState<QRDesignOptions>(DEFAULT_DESIGN);
  const previewRef = useRef<QRPreviewHandle>(null);

  const payload = buildQRPayload(active, content);

  const updateDesign = (patch: Partial<QRDesignOptions>) => {
    setDesign((prev) => ({ ...prev, ...patch }));
  };

  const renderDesignContent = () => {
    switch (activeDesign) {
      case "shape":
        return <ShapeDesign value={design} onChange={updateDesign} />;
      case "logo":
        return <LogoDesign value={design} onChange={updateDesign} />;
      case "levels":
        return <LevelDesign value={design} onChange={updateDesign} />;
      case "frame":
      default:
        return <FrameDesign />;
    }
  };

  const renderFeatureContent = () => {
    switch (active) {
      case "website":
        return (
          <WebsiteQR
            value={content.website}
            onChange={(website) =>
              setContent((prev) => ({ ...prev, website }))
            }
          />
        );
      case "text":
        return (
          <TextQR
            value={content.text}
            onChange={(text) => setContent((prev) => ({ ...prev, text }))}
          />
        );
      default: {
        const currentItem = ITEMS.find((item) => item.value === active);
        const label = currentItem?.label ?? active;
        const Icon = currentItem?.icon ?? Clock;
        return (
          <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-8 text-center">
            <Icon className="size-6 text-muted-foreground" aria-hidden />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <p className="text-sm font-medium text-foreground">{label} QR</p>
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                <Clock className="size-3" aria-hidden />
                Coming soon
              </span>
            </div>
            <p className="max-w-sm text-xs text-muted-foreground">
              {label} QR generation isn&apos;t available yet. Switch to{" "}
              <button
                type="button"
                onClick={() => setActive("website")}
                className="cursor-pointer font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >
                Website
              </button>{" "}
              or{" "}
              <button
                type="button"
                onClick={() => setActive("text")}
                className="cursor-pointer font-medium text-foreground underline underline-offset-4 hover:text-primary"
              >
                Text
              </button>{" "}
              to generate a QR code now.
            </p>
          </div>
        );
      }
    }
  };

  return (
    <div
      id="generator"
      className="border mx-auto bg-accent flex flex-col p-2 w-full gap-2 scroll-mt-20"
    >
      <div className="border bg-background">
        <MorphingNav
          items={ITEMS}
          value={active}
          onValueChange={setActive}
          aria-label="Features"
        />
      </div>
      <div className="flex flex-col lg:flex-row gap-2 border bg-background p-2">
        <div className="flex flex-col w-full min-w-0 lg:w-3/4 gap-4 bg-background p-3 sm:p-6">
          <div className="flex flex-col text-start">
            <div className="flex flex-row items-center gap-2.5 self-start pb-4">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                1
              </span>
              <p className="text-sm font-semibold text-foreground/80">
                Complete the content
              </p>
            </div>
            {renderFeatureContent()}
          </div>
          <Separator />
          <div className="flex min-w-0 flex-col text-start">
            <div className="flex flex-row items-center gap-2.5 self-start pb-4">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                2
              </span>
              <p className="text-sm font-semibold text-foreground/80">
                Design your QR
              </p>
            </div>
            <MorphingNav
              items={DESIGN_TABS}
              value={activeDesign}
              onValueChange={setActiveDesign}
              compact
              aria-label="Designs"
            />
            <div className="p-1 sm:p-2">{renderDesignContent()}</div>
          </div>
        </div>

        {/* QR Display */}
        <div className="border w-full lg:w-1/4 bg-accent">
          <div className="flex flex-col items-center gap-7 p-6 lg:sticky lg:top-20">
            <div className="flex flex-row items-center gap-2.5">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                3
              </span>
              <p className="text-sm font-semibold text-foreground/80">
                Download your QR
              </p>
            </div>

            <QRPreview ref={previewRef} data={payload} design={design} />

            <DropdownMenu>
              <DropdownMenuTrigger
                disabled={!payload}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "cursor-pointer rounded-full px-6 text-muted-foreground hover:text-foreground disabled:cursor-not-allowed",
                )}
              >
                Download QR
                <ChevronDown className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="min-w-40">
                {DOWNLOAD_FORMATS.map(({ label, extension }) => (
                  <DropdownMenuItem
                    key={extension}
                    onClick={() => previewRef.current?.download(extension)}
                  >
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}
