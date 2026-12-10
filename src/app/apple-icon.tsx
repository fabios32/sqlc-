import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Symbol für den Startbildschirm von Handys: dasselbe „>_“ wie im Favicon. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1e1f22" }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path d="M17 21 L29 32 L17 43" fill="none" stroke="#4d8dff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M34 44 H47" fill="none" stroke="#e8eaed" strokeWidth="6.5" strokeLinecap="round" />
        </svg>
      </div>
    ),
    size,
  );
}
