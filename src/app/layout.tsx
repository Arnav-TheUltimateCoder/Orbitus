import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { CampusProvider } from "@/context/CampusContext";
import HealthManager from "@/components/widgets/HealthManager";

import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Orbitus | Digital Campus Platform",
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
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        <Script
          src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"
          defer
          strategy="afterInteractive"
        />
        <Script id="onesignal-init" strategy="afterInteractive">
          {`
            window.OneSignalDeferred = window.OneSignalDeferred || [];
            OneSignalDeferred.push(async function(OneSignal) {
              await OneSignal.init({
                appId: "${process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID || '677cc7b3-05e1-4241-b172-2adb91460148'}",
              });
            });
          `}
        </Script>
      </head>
      <body className="antialiased bg-gray-50 text-gray-900 dark:bg-orbitus-dark dark:text-white min-h-[100dvh] selection:bg-orbitus-gold selection:text-white transition-colors duration-500">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <CampusProvider>
            <HealthManager />
            {children}
          </CampusProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}


