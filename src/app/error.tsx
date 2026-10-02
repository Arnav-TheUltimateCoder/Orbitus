"use client";

import { useEffect, useState } from "react";
import OrbitusErrorView, { Role } from "@/components/errors/OrbitusErrorView";

export default function ErrorBoundary({ error }: { error: Error & { digest?: string } }) {
  const [role, setRole] = useState<Role>("student");

  useEffect(() => {
    console.error("Unhandled App Error:", error);
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("orbitus_mock_role") as Role | null;
      if (stored) setRole(stored);
    }
  }, [error]);

  return <OrbitusErrorView code="500" role={role} customReason={error.message} />;
}
