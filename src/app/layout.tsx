import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Instrument_Serif, Martian_Mono } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Shell } from "@/components/shell/shell";

const display = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });
const sans = Familjen_Grotesk({ variable: "--font-familjen", subsets: ["latin"], display: "swap" });
const mono = Martian_Mono({ variable: "--font-martian", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Meridian: INAIO Stage 1 Survey Station", template: "%s · Meridian" },
  description: "A gamified, syllabus-complete preparation environment for the Indian National AI Olympiad Stage 1. Lessons, practice, spaced revision and timed mock exams.",
  applicationName: "Meridian",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0f1112" },
    { media: "(prefers-color-scheme: light)", color: "#ebe7dd" },
  ],
};

/** Sets theme before first paint so there is no flash between night and day shift. */
const BOOT = `try{var t=localStorage.getItem('meridian.theme');document.documentElement.dataset.theme=t==='day'?'day':'night'}catch(e){document.documentElement.dataset.theme='night'}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="night" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
