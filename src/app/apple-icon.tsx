import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Meridian mark: a survey circle split by its meridian, with the amber signal arc. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f1112" }}>
        <svg width="132" height="132" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="none" stroke="#e9e5db" strokeWidth="3" />
          <path d="M32 4v56" stroke="#e9e5db" strokeWidth="3" />
          <path d="M32 6a26 26 0 0 1 0 52" fill="none" stroke="#d9a44b" strokeWidth="3" />
          <circle cx="32" cy="22" r="4.5" fill="#d9a44b" />
        </svg>
      </div>
    ),
    size,
  );
}
