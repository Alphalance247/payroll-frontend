"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/context/authContext";
import AssistantWidget from "./assistantWidget";

/**
 * Mounts the assistant once for every /admin route (from admin/layout.tsx),
 * so it stays mounted while navigating between admin pages.
 *
 * - Payroll staff (admins) only: role checks otherwise happen per page.
 * - Rendered only after mount: the widget restores its open/expanded state
 *   from sessionStorage, which the server can't read, so rendering it during
 *   SSR would cause a hydration mismatch.
 */
const AdminAssistant = () => {
  const { user, isLoading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted || isLoading || !user?.is_payroll_staff) return null;
  return <AssistantWidget />;
};

export default AdminAssistant;
