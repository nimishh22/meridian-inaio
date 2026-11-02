import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Meridian: INAIO Stage 1 preparation. Thirty-two stations, one morning in December.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const serif = await readFile(join(process.cwd(), "src/app/_fonts/InstrumentSerif-Regular.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0f1112", color: "#e9e5db", fontFamily: "Instrument Serif", padding: 72, position: "relative" }}>
        <svg width="520" height="520" viewBox="0 0 64 64" style={{ position: "absolute", right: -60, top: 55 }}>
          <circle cx="32" cy="32" r="28" fill="none" stroke="#3a4246" strokeWidth="0.6" />
          <circle cx="32" cy="32" r="20" fill="none" stroke="#2a3033" strokeWidth="0.5" strokeDasharray="1 2" />
          <path d="M32 4v56" stroke="#3a4246" strokeWidth="0.6" />
          <path d="M32 4a28 28 0 0 1 0 56" fill="none" stroke="#d9a44b" strokeWidth="0.8" />
          <circle cx="44" cy="18" r="1.4" fill="#84b5aa" />
          <circle cx="20" cy="40" r="1.4" fill="#84b5aa" />
          <circle cx="40" cy="44" r="1.4" fill="#e9e5db" />
          <circle cx="24" cy="20" r="1.4" fill="#e9e5db" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 6, color: "#d9a44b" }}>MERIDIAN · INAIO STAGE 1</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 108, lineHeight: 1 }}>
            <span>Thirty-two stations.</span>
            <span style={{ color: "#b9b6ad" }}>One morning in December.</span>
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#85878a" }}>Free lessons, spaced recall and timed mocks · plans from INR 99 a month</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Instrument Serif", data: serif, style: "normal", weight: 400 }] },
  );
}
