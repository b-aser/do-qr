import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

function FinderSquare() {
  return (
    <div
      style={{
        width: "52px",
        height: "52px",
        border: "10px solid #ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "16px",
          height: "16px",
          backgroundColor: "#ffffff",
        }}
      />
    </div>
  );
}

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "28px",
        backgroundColor: "#171717",
        borderRadius: "36px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <FinderSquare />
        <FinderSquare />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}
      >
        <FinderSquare />
        <div
          style={{
            width: "52px",
            height: "52px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                width: "16px",
                height: "16px",
                backgroundColor: "#ffffff",
                borderRadius: "3px",
              }}
            />
            <div
              style={{
                width: "16px",
                height: "16px",
                backgroundColor: "#ffffff",
                borderRadius: "3px",
              }}
            />
          </div>
          <div
            style={{ display: "flex", justifyContent: "center", width: "100%" }}
          >
            <div
              style={{
                width: "16px",
                height: "16px",
                backgroundColor: "#ffffff",
                borderRadius: "3px",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                width: "16px",
                height: "16px",
                backgroundColor: "#ffffff",
                borderRadius: "3px",
              }}
            />
            <div
              style={{
                width: "16px",
                height: "16px",
                backgroundColor: "#ffffff",
                borderRadius: "3px",
              }}
            />
          </div>
        </div>
      </div>
    </div>,
    { ...size },
  );
}
