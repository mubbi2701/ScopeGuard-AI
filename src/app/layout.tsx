import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex" });

export const metadata: Metadata = {
  title: "ScopeGuard AI: catch unbilled scope creep",
  description: "Paste your SOW and a client message. See what's out of scope, with contract quotes, Jira tickets, and a change order email.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${plex.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
