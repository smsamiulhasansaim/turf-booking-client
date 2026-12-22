"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/types";
import { Loading } from "@/components/ui/States";

/** Sends each role to its own dashboard. */
export default function DashboardIndex() {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (loading) return;
    router.replace(user ? dashboardPath(user) : "/login?next=/dashboard");
  }, [user, loading, router]);
  return <Loading label="Opening your dashboard…" />;
}
