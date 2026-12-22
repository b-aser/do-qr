import type {
  CornersDotStyle,
  CornerSquareStyle,
  DotStyle,
} from "./qr-shapes";

export type { CornersDotStyle, CornerSquareStyle, DotStyle };

export type ErrorCorrectionStyle = "L" | "M" | "Q" | "H";

export type QRDesignOptions = {
  dotType: DotStyle; // "square" | "dots" | "rounded" | "classy" | ...
  cornerSquareType: CornerSquareStyle;
  cornerDotType: CornersDotStyle;
  dotColor: string;
  cornerSquareColor: string;
  cornerDotColor: string;
  backgroundColor: string;
  logo?: string; // Data URL from file input
  logoSize: number; // e.g. 0.4
  errorCorrectionLevel: ErrorCorrectionStyle; // "L" | "M" | "Q" | "H"
  frame: "none" | "scan-me";
};

export type QRContent = {
  website: string;
  text: string;
  vCard: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string; /* ... */
  };
  // pdf / images / video: URL string (see note below)
};
