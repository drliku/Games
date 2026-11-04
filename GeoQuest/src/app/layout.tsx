import "flag-icons/css/flag-icons.min.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { Header } from "@/components/Header";
import { SettingsProvider } from "@/components/SettingsProvider";
import { themeInitScript } from "@/lib/theme-script";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });

export const metadata: Metadata = {
  title: "GeoQuest — Geography Quizzes",
  description: "Fun, fast geography quizzes: flags, capitals, mountains, rivers, landmarks, maps and more. No sign-up needed.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#060a1a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${inter.variable} ${sora.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans">
        <SettingsProvider>
          <Header />
          <main>{children}</main>
          <footer className="mx-auto max-w-6xl px-4 pb-10 text-center text-xs text-muted sm:px-6">
            GeoQuest by The Brain Maze · Map data © Natural Earth · Photos from Wikipedia / Wikimedia Commons · Flags by flag-icons
          </footer>
        </SettingsProvider>
      </body>
    </html>
  );
}
