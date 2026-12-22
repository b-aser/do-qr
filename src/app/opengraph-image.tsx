import { ImageResponse } from "next/og";

export const alt = "QR-er — Free Custom QR Code Generator";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GRID = [
  [1, 1, 1, 0, 1, 1, 1],
  [1, 0, 1, 0, 1, 0, 1],
  [1, 1, 1, 0, 1, 1, 1],
  [0, 0, 0, 1, 0, 0, 0],
  [1, 1, 1, 0, 1, 0, 1],
  [1, 0, 1, 1, 0, 1, 0],
  [1, 1, 1, 0, 1, 1, 1],
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#fafafa",
          padding: "72px 84px",
          color: "#171717",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "680px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "24px",
              fontWeight: 600,
              color: "#525252",
            }}
          >
            <span>QR-er</span>
          </div>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Free Custom QR Code Generator
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.35,
              color: "#525252",
            }}
          >
            Custom shapes, borders, colors, and logos — generated locally in
            your browser. Export PNG, SVG, JPEG, or WebP.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            padding: "28px",
            borderRadius: "24px",
            backgroundColor: "#ffffff",
            border: "2px solid #e5e5e5",
            boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
          }}
        >
          {GRID.map((row, r) => (
            <div key={r} style={{ display: "flex", gap: "10px" }}>
              {row.map((on, c) => (
                <div
                  key={c}
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "6px",
                    backgroundColor: on ? "#171717" : "#f5f5f5",
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
