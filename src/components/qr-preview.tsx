"use client";

import { useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { QrCode } from "lucide-react";
import type QRCodeStyling from "qr-code-styling";
import type { FileExtension, Options } from "qr-code-styling";

import {
  createQRStylingExtension,
  toBuiltInCornerDotType,
  toBuiltInCornerSquareType,
  toBuiltInDotType,
} from "@/lib/qr-shapes";
import type { QRDesignOptions } from "@/lib/types";

export type QRPreviewHandle = {
  download: (extension: FileExtension) => Promise<void>;
};

export type QRPreviewProps = {
  data: string;
  design: QRDesignOptions;
  ref?: React.Ref<QRPreviewHandle>;
};

const PREVIEW_SIZE = 240;
const EXPORT_SIZE = 1024;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function buildStylingOptions(
  data: string,
  design: QRDesignOptions,
  size: number,
  type: "svg" | "canvas",
): Partial<Options> {
  const dotColor = HEX_COLOR_RE.test(design.dotColor)
    ? design.dotColor
    : "#000000";
  const cornerSquareColor = HEX_COLOR_RE.test(design.cornerSquareColor)
    ? design.cornerSquareColor
    : dotColor;
  const cornerDotColor = HEX_COLOR_RE.test(design.cornerDotColor)
    ? design.cornerDotColor
    : dotColor;
  const backgroundColor = HEX_COLOR_RE.test(design.backgroundColor)
    ? design.backgroundColor
    : "#ffffff";

  return {
    type,
    shape: "square",
    width: size,
    height: size,
    margin: Math.round(size * 0.02),
    data,
    qrOptions: {
      errorCorrectionLevel: design.errorCorrectionLevel,
    },
    dotsOptions: {
      type: toBuiltInDotType(design.dotType),
      color: dotColor,
    },
    backgroundOptions: {
      color: backgroundColor,
    },
    cornersSquareOptions: {
      type: toBuiltInCornerSquareType(design.cornerSquareType),
      color: cornerSquareColor,
    },
    cornersDotOptions: {
      type: toBuiltInCornerDotType(design.cornerDotType),
      color: cornerDotColor,
    },
    image: design.logo ?? "",
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: design.logoSize,
      margin: Math.round(size * 0.015),
    },
  };
}

function applyStylingExtension(
  instance: QRCodeStyling,
  design: QRDesignOptions,
) {
  const ext = createQRStylingExtension(
    design.dotType,
    design.cornerSquareType,
    design.cornerDotType,
  );
  if (ext) {
    instance.applyExtension(ext);
  } else {
    instance.deleteExtension();
  }
}

export default function QRPreview({ data, design, ref }: QRPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);

  const previewOptions = useMemo(
    () => buildStylingOptions(data, design, PREVIEW_SIZE, "svg"),
    [data, design],
  );

  const hasData = Boolean(data);

  useEffect(() => {
    const container = containerRef.current;
    if (!hasData || !container) {
      return;
    }

    if (qrRef.current) {
      qrRef.current.update(previewOptions);
      applyStylingExtension(qrRef.current, design);
      return;
    }

    let cancelled = false;
    import("qr-code-styling").then(({ default: QRCodeStylingClass }) => {
      if (cancelled || !containerRef.current) return;
      containerRef.current.innerHTML = "";
      const instance = new QRCodeStylingClass(previewOptions);
      applyStylingExtension(instance, design);
      instance.append(containerRef.current);
      qrRef.current = instance;
    });

    return () => {
      cancelled = true;
    };
  }, [hasData, previewOptions, design]);

  useEffect(() => {
    if (!hasData) return;
    const container = containerRef.current;
    return () => {
      qrRef.current = null;
      if (container) container.innerHTML = "";
    };
  }, [hasData]);

  useImperativeHandle(
    ref,
    () => ({
      async download(extension: FileExtension) {
        if (!data) return;
        const { default: QRCodeStylingClass } = await import("qr-code-styling");
        const exportOptions = buildStylingOptions(
          data,
          design,
          EXPORT_SIZE,
          extension === "svg" ? "svg" : "canvas",
        );
        const exportInstance = new QRCodeStylingClass(exportOptions);
        applyStylingExtension(exportInstance, design);
        await exportInstance.download({ name: "qr-code", extension });
      },
    }),
    [data, design],
  );

  return (
    <div className="flex aspect-square w-full max-w-44 items-center justify-center rounded-xl bg-background p-4 shadow-md ring-1 ring-border/50">
      {data ? (
        <div
          ref={containerRef}
          aria-label="Generated QR code preview"
          className="flex size-full items-center justify-center [&>svg]:size-full [&>canvas]:size-full"
        />
      ) : (
        <QrCode
          className="size-24 text-muted-foreground/50"
          strokeWidth={1.5}
          aria-label="QR code preview placeholder"
        />
      )}
    </div>
  );
}
