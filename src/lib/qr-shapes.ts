import type {
  CornerDotType,
  CornerSquareType,
  DotType,
} from "qr-code-styling";

export type DotStyle =
  | "square"
  | "rounded"
  | "extra-rounded"
  | "dots"
  | "classy"
  | "classy-rounded"
  | "bars-horizontal"
  | "bars-vertical"
  | "star"
  | "diamond"
  | "cross-x"
  | "clover-x"
  | "plus"
  | "plus-rounded"
  | "heart"
  | "sparkle"
  | "confetti";

export type CornerSquareStyle =
  | "none"
  | "square"
  | "dot"
  | "extra-rounded"
  | "skew"
  | "teardrop-tl"
  | "teardrop-br"
  | "leaf"
  | "leaf-circle"
  | "drop-tl-circle"
  | "drop-br-circle"
  | "circle-in-square"
  | "soft-drop-tl"
  | "soft-drop-br"
  | "soft-leaf"
  | "rough-square";

export type CornersDotStyle =
  | "none"
  | "square"
  | "dot"
  | "rounded"
  | "skew"
  | "rough-square"
  | "teardrop-tl"
  | "teardrop-br"
  | "leaf"
  | "starburst"
  | "star"
  | "diamond"
  | "cross-x"
  | "clover-x"
  | "plus"
  | "clover"
  | "heart";

export type QRShapeDefinition<T extends string> = {
  value: T;
  label: string;
  /** SVG path in a 0..100 normalized viewBox (used with fill-rule="evenodd"). */
  path: string;
  /** Built-in qr-code-styling type when not using custom extension rendering. */
  builtIn?: boolean;
  /** Whether the shape rotates to point outward on the 3 QR finder corners. */
  rotateWithCorner?: boolean;
};

export type QRDotStyleDefinition = {
  value: DotStyle;
  label: string;
  builtIn?: boolean;
  /** Single-module SVG path in a 0..100 viewBox for symbol-based dot styles. */
  path?: string;
};

const T = 14.3; // 1/7 of 100 — matches standard QR 7x7 finder ring thickness
const INNER_POS = T;
const INNER_SIZE = 100 - 2 * T; // 71.4
const INNER_R = INNER_SIZE / 2; // 35.7

function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  tl: number,
  tr: number,
  br: number,
  bl: number,
): string {
  return [
    `M${x + tl},${y}`,
    `H${x + w - tr}`,
    tr ? `A${tr},${tr} 0 0 1 ${x + w},${y + tr}` : "",
    `V${y + h - br}`,
    br ? `A${br},${br} 0 0 1 ${x + w - br},${y + h}` : "",
    `H${x + bl}`,
    bl ? `A${bl},${bl} 0 0 1 ${x},${y + h - bl}` : "",
    `V${y + tl}`,
    tl ? `A${tl},${tl} 0 0 1 ${x + tl},${y}` : "",
    "Z",
  ]
    .filter(Boolean)
    .join(" ");
}

function circlePath(cx: number, cy: number, r: number): string {
  return `M${cx - r},${cy} A${r},${r} 0 1 0 ${cx + r},${cy} A${r},${r} 0 1 0 ${cx - r},${cy} Z`;
}

function polygonPath(points: [number, number][]): string {
  return (
    points
      .map(
        ([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`,
      )
      .join(" ") + " Z"
  );
}

function ringRounded(
  tl: number,
  tr: number,
  br: number,
  bl: number,
  innerCircle = false,
): string {
  const outer = roundedRectPath(0, 0, 100, 100, tl, tr, br, bl);
  if (innerCircle) {
    return `${outer} ${circlePath(50, 50, INNER_R)}`;
  }
  const inner = roundedRectPath(
    INNER_POS,
    INNER_POS,
    INNER_SIZE,
    INNER_SIZE,
    Math.max(0, tl - T),
    Math.max(0, tr - T),
    Math.max(0, br - T),
    Math.max(0, bl - T),
  );
  return `${outer} ${inner}`;
}

function starPath(
  cx: number,
  cy: number,
  points: number,
  outerR: number,
  innerR: number,
  startAngleDeg = -90,
): string {
  const coords: [number, number][] = [];
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = ((startAngleDeg + (i * 360) / total) * Math.PI) / 180;
    coords.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  return polygonPath(coords);
}

function roughSquareOuter(inset = 0, amp = 2.6, steps = 9): string {
  const pts: [number, number][] = [];
  const min = inset;
  const max = 100 - inset;
  const wobble = (i: number, seed: number) =>
    Math.sin(i * 2.9 + seed) * amp * 0.65 +
    Math.cos(i * 5.1 + seed * 1.7) * amp * 0.35;

  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    pts.push([min + t * (max - min), min + (i === 0 ? 0 : wobble(i, 1))]);
  }
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    pts.push([max + (i === 0 ? 0 : wobble(i, 3)), min + t * (max - min)]);
  }
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    pts.push([max - t * (max - min), max + (i === 0 ? 0 : wobble(i, 5))]);
  }
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    pts.push([min + (i === 0 ? 0 : wobble(i, 7)), max - t * (max - min)]);
  }
  return polygonPath(pts);
}

function cloverPath(rotated: boolean): string {
  // Single closed 4-lobe outline (no overlapping subpaths under fill-rule="evenodd").
  const r = 20;
  if (!rotated) {
    return [
      "M32,32",
      `A${r},${r} 0 1 1 68,32`,
      `A${r},${r} 0 1 1 68,68`,
      `A${r},${r} 0 1 1 32,68`,
      `A${r},${r} 0 1 1 32,32`,
      "Z",
    ].join(" ");
  }
  const d = 25.5; // 18 * sqrt(2) — rotated waist corners around (50, 50)
  return [
    `M50,${50 - d}`,
    `A${r},${r} 0 1 1 ${50 + d},50`,
    `A${r},${r} 0 1 1 50,${50 + d}`,
    `A${r},${r} 0 1 1 ${50 - d},50`,
    `A${r},${r} 0 1 1 50,${50 - d}`,
    "Z",
  ].join(" ");
}

const SKEW_OUTER = polygonPath([
  [2, 2],
  [93, 9],
  [98, 98],
  [8, 93],
]);

const SKEW_INNER = polygonPath([
  [17, 17],
  [79, 22],
  [83, 83],
  [22, 79],
]);

const SKEW_DOT = polygonPath([
  [3, 3],
  [95, 10],
  [97, 97],
  [7, 92],
]);

const CROSS_X_PATH = polygonPath([
  [18, 0],
  [50, 30],
  [82, 0],
  [100, 18],
  [70, 50],
  [100, 82],
  [82, 100],
  [50, 70],
  [18, 100],
  [0, 82],
  [30, 50],
  [0, 18],
]);

const PLUS_PATH = polygonPath([
  [32, 2],
  [68, 2],
  [68, 32],
  [98, 32],
  [98, 68],
  [68, 68],
  [68, 98],
  [32, 98],
  [32, 68],
  [2, 68],
  [2, 32],
  [32, 32],
]);

const PLUS_ROUNDED_PATH =
  "M50,4 C60,4 66,11 66,22 V34 H78 C89,34 96,40 96,50 C96,60 89,66 78,66 H66 V78 C66,89 60,96 50,96 C40,96 34,89 34,78 V66 H22 C11,66 4,60 4,50 C4,40 11,34 22,34 H34 V22 C34,11 40,4 50,4 Z";

const HEART_PATH =
  "M50,92 C48,90 8,63 8,33 C8,18 19,8 32,8 C40,8 47,12 50,19 C53,12 60,8 68,8 C81,8 92,18 92,33 C92,63 52,90 50,92 Z";

const DIAMOND_PATH = polygonPath([
  [50, 2],
  [98, 50],
  [50, 98],
  [2, 50],
]);

const SPARKLE_PATH =
  "M50,0 C54,32 68,46 100,50 C68,54 54,68 50,100 C46,68 32,54 0,50 C32,46 46,32 50,0 Z";

const STAR_PATH = starPath(50, 50, 5, 50, 21);
const CLOVER_X_PATH = cloverPath(true);
const CONFETTI_SQUARE_PATH = roundedRectPath(8, 8, 84, 84, 6, 6, 6, 6);

export const DOT_STYLES: QRDotStyleDefinition[] = [
  { value: "square", label: "Square", builtIn: true },
  { value: "rounded", label: "Rounded", builtIn: true },
  { value: "extra-rounded", label: "Extra rounded", builtIn: true },
  { value: "dots", label: "Dots", builtIn: true },
  { value: "classy", label: "Classy", builtIn: true },
  { value: "classy-rounded", label: "Classy rounded", builtIn: true },
  { value: "bars-horizontal", label: "Horizontal bars" },
  { value: "bars-vertical", label: "Vertical bars" },
  { value: "star", label: "Stars", path: STAR_PATH },
  { value: "diamond", label: "Diamonds", path: DIAMOND_PATH },
  { value: "cross-x", label: "Cross X", path: CROSS_X_PATH },
  { value: "clover-x", label: "Clover X", path: CLOVER_X_PATH },
  { value: "plus", label: "Plus", path: PLUS_PATH },
  { value: "plus-rounded", label: "Rounded plus", path: PLUS_ROUNDED_PATH },
  { value: "heart", label: "Hearts", path: HEART_PATH },
  { value: "sparkle", label: "Sparkles", path: SPARKLE_PATH },
  { value: "confetti", label: "Confetti", path: CONFETTI_SQUARE_PATH },
];

export const BORDER_STYLES: QRShapeDefinition<CornerSquareStyle>[] = [
  {
    value: "square",
    label: "Square",
    path: ringRounded(0, 0, 0, 0),
    builtIn: true,
  },
  {
    value: "dot",
    label: "Circle",
    path: `${circlePath(50, 50, 50)} ${circlePath(50, 50, INNER_R)}`,
    builtIn: true,
  },
  {
    value: "extra-rounded",
    label: "Rounded",
    path: ringRounded(26, 26, 26, 26),
    builtIn: true,
  },
  {
    value: "skew",
    label: "Skew",
    path: `${SKEW_OUTER} ${SKEW_INNER}`,
    rotateWithCorner: true,
  },
  {
    value: "teardrop-tl",
    label: "Drop top-left",
    path: ringRounded(0, 50, 50, 50),
    rotateWithCorner: true,
  },
  {
    value: "teardrop-br",
    label: "Drop bottom-right",
    path: ringRounded(50, 50, 0, 50),
    rotateWithCorner: true,
  },
  {
    value: "leaf",
    label: "Leaf",
    path: ringRounded(0, 50, 0, 50),
    rotateWithCorner: true,
  },
  {
    value: "leaf-circle",
    label: "Leaf ring",
    path: ringRounded(0, 50, 0, 50, true),
    rotateWithCorner: true,
  },
  {
    value: "drop-tl-circle",
    label: "Drop ring top-left",
    path: ringRounded(0, 50, 50, 50, true),
    rotateWithCorner: true,
  },
  {
    value: "drop-br-circle",
    label: "Drop ring bottom-right",
    path: ringRounded(50, 50, 0, 50, true),
    rotateWithCorner: true,
  },
  {
    value: "circle-in-square",
    label: "Square circle",
    path: ringRounded(0, 0, 0, 0, true),
  },
  {
    value: "soft-drop-tl",
    label: "Soft drop top-left",
    path: ringRounded(0, 32, 32, 32),
    rotateWithCorner: true,
  },
  {
    value: "soft-drop-br",
    label: "Soft drop bottom-right",
    path: ringRounded(32, 32, 0, 32),
    rotateWithCorner: true,
  },
  {
    value: "soft-leaf",
    label: "Soft leaf",
    path: ringRounded(0, 32, 0, 32),
    rotateWithCorner: true,
  },
  {
    value: "rough-square",
    label: "Stamp",
    path: `${roughSquareOuter(2, 2.4, 10)} ${roughSquareOuter(16, 1.8, 8)}`,
  },
];

export const CENTER_STYLES: QRShapeDefinition<CornersDotStyle>[] = [
  {
    value: "square",
    label: "Square",
    path: roundedRectPath(0, 0, 100, 100, 0, 0, 0, 0),
    builtIn: true,
  },
  {
    value: "dot",
    label: "Circle",
    path: circlePath(50, 50, 50),
    builtIn: true,
  },
  {
    value: "rounded",
    label: "Rounded",
    path: roundedRectPath(0, 0, 100, 100, 26, 26, 26, 26),
  },
  {
    value: "skew",
    label: "Skew",
    path: SKEW_DOT,
    rotateWithCorner: true,
  },
  {
    value: "rough-square",
    label: "Stamp",
    path: roughSquareOuter(2, 2.8, 9),
  },
  {
    value: "teardrop-tl",
    label: "Drop top-left",
    path: roundedRectPath(0, 0, 100, 100, 0, 50, 50, 50),
    rotateWithCorner: true,
  },
  {
    value: "teardrop-br",
    label: "Drop bottom-right",
    path: roundedRectPath(0, 0, 100, 100, 50, 50, 0, 50),
    rotateWithCorner: true,
  },
  {
    value: "leaf",
    label: "Leaf",
    path: roundedRectPath(0, 0, 100, 100, 0, 50, 0, 50),
    rotateWithCorner: true,
  },
  {
    value: "starburst",
    label: "Starburst",
    path: starPath(50, 50, 16, 50, 36),
  },
  {
    value: "star",
    label: "Star",
    path: STAR_PATH,
  },
  {
    value: "diamond",
    label: "Diamond",
    path: DIAMOND_PATH,
  },
  {
    value: "cross-x",
    label: "Cross X",
    path: CROSS_X_PATH,
  },
  {
    value: "clover-x",
    label: "Clover X",
    path: CLOVER_X_PATH,
  },
  {
    value: "plus",
    label: "Plus",
    path: PLUS_PATH,
  },
  {
    value: "clover",
    label: "Clover",
    path: cloverPath(false),
  },
  {
    value: "heart",
    label: "Heart",
    path: HEART_PATH,
  },
];

export const DOT_STYLE_MAP = new Map(
  DOT_STYLES.map((style) => [style.value, style]),
);

export const BORDER_STYLE_MAP = new Map(
  BORDER_STYLES.map((style) => [style.value, style]),
);

export const CENTER_STYLE_MAP = new Map(
  CENTER_STYLES.map((style) => [style.value, style]),
);

export function toBuiltInDotType(style: DotStyle): DotType {
  const def = DOT_STYLE_MAP.get(style);
  if (def?.builtIn) return style as DotType;
  return "square";
}

export function toBuiltInCornerSquareType(
  style: CornerSquareStyle,
): CornerSquareType | undefined {
  if (style === "none") return undefined;
  if (style === "square" || style === "dot" || style === "extra-rounded") {
    return style;
  }
  return "square";
}

export function toBuiltInCornerDotType(
  style: CornersDotStyle,
): CornerDotType | undefined {
  if (style === "none") return undefined;
  if (style === "square" || style === "dot") return style;
  return "square";
}

function getCornerRotation(clipPathAttr: string): number {
  if (clipPathAttr.includes("-1-0-")) return 90; // top-right
  if (clipPathAttr.includes("-0-1-")) return -90; // bottom-left
  return 0; // top-left
}

function replaceCornerRects(
  svg: SVGElement,
  kind: "square" | "dot",
  shape: QRShapeDefinition<string>,
) {
  const prefix =
    kind === "square"
      ? "clip-path-corners-square-color-"
      : "clip-path-corners-dot-color-";
  const rects = svg.querySelectorAll(`rect[clip-path*="${prefix}"]`);

  rects.forEach((rect) => {
    const x = parseFloat(rect.getAttribute("x") ?? "0");
    const y = parseFloat(rect.getAttribute("y") ?? "0");
    const width = parseFloat(rect.getAttribute("width") ?? "0");
    const height = parseFloat(rect.getAttribute("height") ?? "0");
    const fill = rect.getAttribute("fill") ?? "#000000";
    const clipPathAttr = rect.getAttribute("clip-path") ?? "";

    if (!width || !height) return;

    const rotation = shape.rotateWithCorner
      ? getCornerRotation(clipPathAttr)
      : 0;
    const scaleX = width / 100;
    const scaleY = height / 100;
    const cx = x + width / 2;
    const cy = y + height / 2;

    const path = svg.ownerDocument.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    path.setAttribute("d", shape.path);
    path.setAttribute("fill", fill);
    path.setAttribute("fill-rule", "evenodd");

    const transforms = [
      rotation ? `rotate(${rotation} ${cx} ${cy})` : "",
      `translate(${x} ${y})`,
      `scale(${scaleX} ${scaleY})`,
    ]
      .filter(Boolean)
      .join(" ");
    path.setAttribute("transform", transforms);

    rect.parentNode?.replaceChild(path, rect);
  });
}

function deterministicTilt(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  const frac = n - Math.floor(n);
  return (frac - 0.5) * 28; // -14deg .. +14deg
}

function replaceBodyDots(svg: SVGElement, dotStyle: QRDotStyleDefinition) {
  const clipPath = svg.querySelector('clipPath[id^="clip-path-dot-color-"]');
  const fillRect = svg.querySelector('rect[clip-path*="clip-path-dot-color-"]');
  if (!clipPath || !fillRect) return;

  const fill = fillRect.getAttribute("fill") ?? "#000000";
  const dotRects = Array.from(clipPath.querySelectorAll("rect")).map((r) => ({
    x: parseFloat(r.getAttribute("x") ?? "0"),
    y: parseFloat(r.getAttribute("y") ?? "0"),
    w: parseFloat(r.getAttribute("width") ?? "0"),
    h: parseFloat(r.getAttribute("height") ?? "0"),
  }));

  if (dotRects.length === 0) return;

  const doc = svg.ownerDocument;
  const group = doc.createElementNS("http://www.w3.org/2000/svg", "g");
  group.setAttribute("fill", fill);

  if (dotStyle.value === "bars-horizontal") {
    const rows = new Map<number, typeof dotRects>();
    for (const d of dotRects) {
      const key = Math.round(d.y * 10);
      const list = rows.get(key) ?? [];
      list.push(d);
      rows.set(key, list);
    }

    rows.forEach((row) => {
      row.sort((a, b) => a.x - b.x);
      let start = row[0];
      let end = row[0];

      const emit = () => {
        const insetY = start.h * 0.12;
        const insetX = start.w * 0.06;
        const barH = start.h - insetY * 2;
        const barW = Math.max(barH, end.x + end.w - start.x - insetX * 2);
        const rect = doc.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", String(start.x + insetX));
        rect.setAttribute("y", String(start.y + insetY));
        rect.setAttribute("width", String(barW));
        rect.setAttribute("height", String(barH));
        rect.setAttribute("rx", String(barH / 2));
        rect.setAttribute("ry", String(barH / 2));
        group.appendChild(rect);
      };

      for (let i = 1; i < row.length; i++) {
        const next = row[i];
        if (Math.abs(next.x - (end.x + end.w)) <= end.w * 0.25) {
          end = next;
        } else {
          emit();
          start = next;
          end = next;
        }
      }
      emit();
    });
  } else if (dotStyle.value === "bars-vertical") {
    const cols = new Map<number, typeof dotRects>();
    for (const d of dotRects) {
      const key = Math.round(d.x * 10);
      const list = cols.get(key) ?? [];
      list.push(d);
      cols.set(key, list);
    }

    cols.forEach((col) => {
      col.sort((a, b) => a.y - b.y);
      let start = col[0];
      let end = col[0];

      const emit = () => {
        const insetX = start.w * 0.12;
        const insetY = start.h * 0.06;
        const barW = start.w - insetX * 2;
        const barH = Math.max(barW, end.y + end.h - start.y - insetY * 2);
        const rect = doc.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", String(start.x + insetX));
        rect.setAttribute("y", String(start.y + insetY));
        rect.setAttribute("width", String(barW));
        rect.setAttribute("height", String(barH));
        rect.setAttribute("rx", String(barW / 2));
        rect.setAttribute("ry", String(barW / 2));
        group.appendChild(rect);
      };

      for (let i = 1; i < col.length; i++) {
        const next = col[i];
        if (Math.abs(next.y - (end.y + end.h)) <= end.h * 0.25) {
          end = next;
        } else {
          emit();
          start = next;
          end = next;
        }
      }
      emit();
    });
  } else if (dotStyle.path) {
    for (const d of dotRects) {
      if (!d.w || !d.h) continue;
      const path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", dotStyle.path);
      path.setAttribute("fill-rule", "evenodd");

      const rotation =
        dotStyle.value === "confetti" ? deterministicTilt(d.x, d.y) : 0;
      const cx = d.x + d.w / 2;
      const cy = d.y + d.h / 2;
      const transforms = [
        rotation ? `rotate(${rotation.toFixed(1)} ${cx} ${cy})` : "",
        `translate(${d.x} ${d.y})`,
        `scale(${d.w / 100} ${d.h / 100})`,
      ]
        .filter(Boolean)
        .join(" ");
      path.setAttribute("transform", transforms);
      group.appendChild(path);
    }
  } else {
    return;
  }

  fillRect.parentNode?.replaceChild(group, fillRect);
}

export function createQRStylingExtension(
  dotStyle: DotStyle,
  cornerSquareStyle: CornerSquareStyle,
  cornerDotStyle: CornersDotStyle,
) {
  const dotDef = DOT_STYLE_MAP.get(dotStyle);
  const borderShape = BORDER_STYLE_MAP.get(cornerSquareStyle);
  const centerShape = CENTER_STYLE_MAP.get(cornerDotStyle);

  const customDot = dotDef && !dotDef.builtIn ? dotDef : null;
  const customBorder = borderShape && !borderShape.builtIn ? borderShape : null;
  const customCenter = centerShape && !centerShape.builtIn ? centerShape : null;

  if (!customDot && !customBorder && !customCenter) return null;

  return (svg: SVGElement) => {
    if (customDot) replaceBodyDots(svg, customDot);
    if (customBorder) replaceCornerRects(svg, "square", customBorder);
    if (customCenter) replaceCornerRects(svg, "dot", customCenter);
  };
}
