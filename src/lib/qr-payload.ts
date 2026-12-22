import { QRContent } from "./types";

export function buildQRPayload(activeTab: string, content: QRContent): string {
  switch (activeTab) {
    case "website":
      return content.website.trim();
    case "text":
      return content.text.trim();
    default:
      return "";
  }
}
