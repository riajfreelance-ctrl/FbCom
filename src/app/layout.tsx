import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "VortexLite | Next-Gen Meta Automation",
  description: "Architect and implement a highly scalable, multi-tenant Comment-to-Inbox Meta Automation SaaS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" style={{ colorScheme: 'light' }}>
      <body
        className={`${inter.variable} ${lora.variable} antialiased lavender-sky min-h-screen`}
      >
        {children}
      </body>
    </html>
  );
}
