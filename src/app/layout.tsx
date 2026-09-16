import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CampusProvider } from "@/context/CampusContext";
import HealthManager from "@/components/widgets/HealthManager";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Orbitus | Real School Operating System",
  description:
    "Next-generation digital campus platform integrating real-time bus telemetry, GenAI multimodal quiz studio, zero-fee UPI checkout, and modern glassmorphic Bento dashboard.",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased text-slate-800 bg-slate-50 min-h-screen selection:bg-emerald-500 selection:text-white">
        <CampusProvider>
          <HealthManager />
          {children}
        </CampusProvider>
      </body>
    </html>
  );
}

