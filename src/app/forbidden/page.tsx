"use client";

import { useEffect, useState } from "react";
import OrbitusErrorView, { Role } from "@/components/errors/OrbitusErrorView";

export default function ForbiddenPage() {
  const [role, setRole] = useState<Role>("student");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("orbitus_mock_role") as Role | null;
      if (stored) setRole(stored);
    }
  }, []);

  return <OrbitusErrorView code="403" role={role} />;
}
