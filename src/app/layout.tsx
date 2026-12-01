import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono, Newsreader } from "next/font/google";
import { AISettingsProvider } from "@/lib/ai-settings";
import { themeInitScript } from "@/components/kit/theme-toggle";
import "./globals.css";

const sans = IBM_Plex_Sans({ variable: "--font-sans-src", subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = IBM_Plex_Mono({ variable: "--font-mono-src", subsets: ["latin"], weight: ["400", "500"] });
const display = Newsreader({ variable: "--font-display-src", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "ResearchTeam AI: multi-agent research with visible handoffs",
  description: "Demo project: a Planner, Researcher, Writer and Critic agent team that turns your sources into a cited report. The Critic flags unsupported claims and a human approves before export.",
  icons: { icon: "/icon.svg" },
  openGraph: { title: "ResearchTeam AI", description: "Multi-agent research and report team with a Critic and a human review gate. Demo project by Akshay Kumar.", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable} h-full antialiased`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeInitScript }} /></head>
      <body className="flex min-h-full flex-col"><AISettingsProvider>{children}</AISettingsProvider></body>
    </html>
  );
}
