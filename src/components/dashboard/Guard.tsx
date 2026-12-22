"use client";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Empty, Loading } from "@/components/ui/States";
import type { Role } from "@/lib/types";

/** Client-side role guard. The API must still enforce permissions server-side. */
export default function Guard({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading label="Checking your session…" />;
  if (!user)
    return <Empty title="Please log in" hint="You need an account to view this page."
      action={<Link className="btn btn-primary" href="/login">Go to login</Link>} />;
  if (roles && !roles.includes(user.role) && !(roles.includes("player") && user.role === "user"))
    return <Empty title="Access denied" hint={`This area is for ${roles.join(" / ")} accounts. You are signed in as ${user.role}.`}
      action={<Link className="btn btn-primary" href="/dashboard">My dashboard</Link>} />;
  return <>{children}</>;
}
