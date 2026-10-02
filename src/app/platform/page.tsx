import { PlatformDashboard } from "@/components/platform/PlatformDashboard";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Platform Overview | Orbitus Platform",
  description: "SuperAdmin dashboard for monitoring all active tenants.",
};

export default function PlatformPage() {
  return <PlatformDashboard />;
}
