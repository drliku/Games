import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { AppProviders } from "@/components/layout/AppProviders";
import { AppShell } from "@/components/layout/AppShell";
import { STORAGE_KEYS } from "@/lib/storage/persist";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
// The Brain Maze display face, used for the wordmark and headings.
const brain = localFont({ src: "./fonts/Brain.ttf", variable: "--font-brain", display: "swap", weight: "400" });

export const metadata: Metadata = {
  title: { default: "Chess Academy", template: "%s · Chess Academy" },
  description: "Learn chess one move at a time, from your very first move to advanced strategy.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF8F6" },
    { media: "(prefers-color-scheme: dark)", color: "#121830" },
  ],
};

// Applies the saved theme before first paint to avoid a flash of the wrong theme.
const themeScript = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  STORAGE_KEYS.settings,
)})||"{}").state||{};var t=s.theme||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";if(s.animations==="on"||s.animations==="off")document.documentElement.dataset.motion=s.animations;}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${brain.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
