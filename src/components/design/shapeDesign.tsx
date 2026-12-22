"use client";

import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  BORDER_STYLES,
  CENTER_STYLES,
  DOT_STYLES,
  type QRDotStyleDefinition,
} from "@/lib/qr-shapes";
import { cn } from "@/lib/utils";
import type { QRDesignOptions } from "@/lib/types";

export type ShapeDesignProps = {
  value: QRDesignOptions;
  onChange: (patch: Partial<QRDesignOptions>) => void;
};

const DOT_COLOR_PRESETS = [
  "#000000",
  "#1e3a8a",
  "#14532d",
  "#7f1d1d",
  "#581c87",
];

const BG_COLOR_PRESETS = [
  "#ffffff",
  "#f8fafc",
  "#fefce8",
  "#f0fdf4",
  "#eff6ff",
];

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function resolveHex(color: string, fallback: string) {
  return HEX_COLOR_RE.test(color) ? color : fallback;
}

// 5x5 mini QR-like pattern matching the reference preview style.
const MINI_PATTERN: number[][] = [
  [1, 1, 0, 0, 1],
  [1, 0, 1, 1, 0],
  [0, 1, 1, 0, 1],
  [1, 1, 0, 1, 1],
  [1, 0, 1, 1, 0],
];

const CONFETTI_ANGLES = [-12, 8, -6, 14, -10, 9, -14, 11, -5, 13, -8, 6, -11, 10, -7];

function DotStylePreview({
  style,
  color,
  backgroundColor,
}: {
  style: QRDotStyleDefinition;
  color: string;
  backgroundColor: string;
}) {
  const cell = 20;
  const containerClass =
    "flex size-10 shrink-0 items-center justify-center rounded-md border border-border/60 p-1";

  if (style.value === "bars-horizontal") {
    const bars: React.ReactNode[] = [];
    MINI_PATTERN.forEach((row, r) => {
      let c = 0;
      while (c < row.length) {
        if (!row[c]) {
          c++;
          continue;
        }
        const start = c;
        while (c + 1 < row.length && row[c + 1]) c++;
        const barH = cell * 0.72;
        const barW = (c - start + 1) * cell - cell * 0.16;
        bars.push(
          <rect
            key={`${r}-${start}`}
            x={start * cell + cell * 0.08}
            y={r * cell + (cell - barH) / 2}
            width={barW}
            height={barH}
            rx={barH / 2}
            fill={color}
          />,
        );
        c++;
      }
    });
    return (
      <span className={containerClass} style={{ backgroundColor }}>
        <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
          {bars}
        </svg>
      </span>
    );
  }

  if (style.value === "bars-vertical") {
    const bars: React.ReactNode[] = [];
    for (let c = 0; c < 5; c++) {
      let r = 0;
      while (r < 5) {
        if (!MINI_PATTERN[r][c]) {
          r++;
          continue;
        }
        const start = r;
        while (r + 1 < 5 && MINI_PATTERN[r + 1][c]) r++;
        const barW = cell * 0.72;
        const barH = (r - start + 1) * cell - cell * 0.16;
        bars.push(
          <rect
            key={`${start}-${c}`}
            x={c * cell + (cell - barW) / 2}
            y={start * cell + cell * 0.08}
            width={barW}
            height={barH}
            rx={barW / 2}
            fill={color}
          />,
        );
        r++;
      }
    }
    return (
      <span className={containerClass} style={{ backgroundColor }}>
        <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
          {bars}
        </svg>
      </span>
    );
  }

  let dotIndex = 0;
  return (
    <span className={containerClass} style={{ backgroundColor }}>
      <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
        {MINI_PATTERN.map((row, r) =>
          row.map((on, c) => {
            if (!on) return null;
            const x = c * cell;
            const y = r * cell;
            const idx = dotIndex++;

            if (style.path) {
              const angle =
                style.value === "confetti"
                  ? CONFETTI_ANGLES[idx % CONFETTI_ANGLES.length]
                  : 0;
              const cx = x + cell / 2;
              const cy = y + cell / 2;
              const transform = angle
                ? `rotate(${angle} ${cx} ${cy}) translate(${x} ${y}) scale(${cell / 100})`
                : `translate(${x} ${y}) scale(${cell / 100})`;
              return (
                <path
                  key={`${r}-${c}`}
                  d={style.path}
                  fill={color}
                  fillRule="evenodd"
                  transform={transform}
                />
              );
            }

            if (style.value === "dots") {
              return (
                <circle
                  key={`${r}-${c}`}
                  cx={x + cell / 2}
                  cy={y + cell / 2}
                  r={cell * 0.44}
                  fill={color}
                />
              );
            }

            if (style.value === "classy" || style.value === "classy-rounded") {
              const rad = style.value === "classy-rounded" ? 7 : 4;
              return (
                <path
                  key={`${r}-${c}`}
                  d={`M${x + rad},${y} H${x + cell} V${y + cell - rad} Q${x + cell},${y + cell} ${x + cell - rad},${y + cell} H${x} V${y + rad} Q${x},${y} ${x + rad},${y} Z`}
                  fill={color}
                />
              );
            }

            const rx =
              style.value === "extra-rounded"
                ? 7
                : style.value === "rounded"
                  ? 4.5
                  : 0;
            return (
              <rect
                key={`${r}-${c}`}
                x={x}
                y={y}
                width={cell}
                height={cell}
                rx={rx}
                fill={color}
              />
            );
          }),
        )}
      </svg>
    </span>
  );
}

function ShapePathPreview({
  path,
  color,
}: {
  path: string;
  color: string;
}) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center p-1">
      <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
        <path d={path} fill={color} fillRule="evenodd" />
      </svg>
    </span>
  );
}

function ColorField({
  id,
  label,
  value,
  fallback,
  presets,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  fallback: string;
  presets: string[];
  onChange: (color: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="color"
          value={resolveHex(value, fallback)}
          onChange={(e) => onChange(e.target.value)}
          className="size-8 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
        />
        <Input
          aria-label={`${label} hex`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="font-mono uppercase"
          maxLength={7}
        />
      </div>
      <div className="flex items-center gap-1.5">
        {presets.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Use ${label.toLowerCase()} ${color}`}
            onClick={() => onChange(color)}
            style={{ backgroundColor: color }}
            className={cn(
              "size-6 cursor-pointer rounded-full border transition-transform hover:scale-110",
              value.toLowerCase() === color
                ? "ring-2 ring-primary ring-offset-2"
                : "border-border",
            )}
          />
        ))}
      </div>
    </div>
  );
}

export default function ShapeDesign({ value, onChange }: ShapeDesignProps) {
  const safeDotColor = resolveHex(value.dotColor, "#000000");
  const safeBorderColor = resolveHex(value.cornerSquareColor, safeDotColor);
  const safeBorderDotColor = resolveHex(value.cornerDotColor, safeDotColor);
  const safeBgColor = resolveHex(value.backgroundColor, "#ffffff");

  const invertBodyColors = () => {
    onChange({
      dotColor: safeBgColor,
      backgroundColor: safeDotColor,
    });
  };

  const invertBorderColors = () => {
    onChange({
      cornerSquareColor: safeBorderDotColor,
      cornerDotColor: safeBorderColor,
    });
  };

  return (
    <div className="flex flex-col gap-5 text-sm">
      {/* Body style & colors */}
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-muted/20 p-3 sm:p-4">
        <p className="font-medium text-foreground">Shape style</p>

        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {DOT_STYLES.map((item) => {
            const active = value.dotType === item.value;
            return (
              <button
                key={item.value}
                type="button"
                title={item.label}
                aria-label={item.label}
                aria-pressed={active}
                onClick={() => onChange({ dotType: item.value })}
                className={cn(
                  "flex shrink-0 cursor-pointer items-center justify-center rounded-lg border p-1.5 transition-colors outline-none",
                  "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-primary/10 border-border"
                    : "border-transparent bg-transparent",
                )}
              >
                <DotStylePreview
                  style={item}
                  color={safeDotColor}
                  backgroundColor={safeBgColor}
                />
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2">
            <ColorField
              id="qr-dot-color"
              label="Dot color"
              value={value.dotColor}
              fallback="#000000"
              presets={DOT_COLOR_PRESETS}
              onChange={(dotColor) => onChange({ dotColor })}
            />
            <ColorField
              id="qr-bg-color"
              label="Background color"
              value={value.backgroundColor}
              fallback="#ffffff"
              presets={BG_COLOR_PRESETS}
              onChange={(backgroundColor) => onChange({ backgroundColor })}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={invertBodyColors}
            className="shrink-0 cursor-pointer self-start rounded-full px-4 sm:self-end"
          >
            <RefreshCw className="size-3.5" />
            Invert
          </Button>
        </div>
      </div>

      <Separator />

      {/* Borders section: border style, center style, border color, center color */}
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-muted/20 p-3 sm:p-4">
        <p className="font-medium text-foreground">Border &amp; center style</p>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">
            Border style
          </p>
          <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {BORDER_STYLES.map((item) => {
              const active = value.cornerSquareType === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-pressed={active}
                  onClick={() => onChange({ cornerSquareType: item.value })}
                  className={cn(
                    "flex shrink-0 cursor-pointer items-center justify-center rounded-lg border p-1.5 transition-colors outline-none",
                    "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary/10"
                      : "border-transparent bg-transparent",
                  )}
                >
                  <ShapePathPreview path={item.path} color={safeBorderColor} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">
            Center style
          </p>
          <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CENTER_STYLES.map((item) => {
              const active = value.cornerDotType === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-pressed={active}
                  onClick={() => onChange({ cornerDotType: item.value })}
                  className={cn(
                    "flex shrink-0 cursor-pointer items-center justify-center rounded-lg border p-1.5 transition-colors outline-none",
                    "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary/10 border-border"
                      : "border-transparent bg-transparent",
                  )}
                >
                  <ShapePathPreview
                    path={item.path}
                    color={safeBorderDotColor}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-5 sm:grid-cols-2">
            <ColorField
              id="qr-border-color"
              label="Border color"
              value={value.cornerSquareColor}
              fallback={safeDotColor}
              presets={DOT_COLOR_PRESETS}
              onChange={(cornerSquareColor) => onChange({ cornerSquareColor })}
            />
            <ColorField
              id="qr-border-dot-color"
              label="Center color"
              value={value.cornerDotColor}
              fallback={safeDotColor}
              presets={DOT_COLOR_PRESETS}
              onChange={(cornerDotColor) => onChange({ cornerDotColor })}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={invertBorderColors}
            className="shrink-0 cursor-pointer self-start rounded-full px-4 sm:self-end"
          >
            <RefreshCw className="size-3.5" />
            Invert
          </Button>
        </div>
      </div>
    </div>
  );
}
