import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0A0A0A",
          border: "4px solid rgba(255,255,255,0.14)",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "flex-start",
          padding: "24px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "26px",
            right: "26px",
            width: "26px",
            height: "26px",
            background: "#FF4D2A",
          }}
        />
        <span
          style={{
            color: "#F5F5F5",
            fontSize: "74px",
            fontWeight: 700,
            letterSpacing: "-0.05em",
            lineHeight: 0.9,
          }}
        >
          SH
        </span>
      </div>
    ),
    { ...size },
  );
}
