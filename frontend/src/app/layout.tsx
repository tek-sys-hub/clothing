import type { Metadata } from "next";
import { Quicksand, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const quicksand = Quicksand({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "NOIR | Runway Lookbook Autumn Winter 2026",
  description:
    "Interactive 3D Runway and Shop the Look experience for NOIR Men's Wear Autumn Winter 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      style={{ scrollbarWidth: "none" }}
      className={`${quicksand.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} h-full overflow-hidden no-scrollbar antialiased`}
    >
      <body
        style={{ scrollbarWidth: "none" }}
        className="h-full overflow-hidden no-scrollbar bg-[#F3F4F7] text-[#16171A] select-none"
      >
        {children}
      </body>
    </html>
  );
}
