"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DownloadsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/vault");
  }, [router]);

  return (
    <div className="flex h-64 items-center justify-center text-sm text-zinc-500">
      Redirecting to Campus Vault...
    </div>
  );
}
