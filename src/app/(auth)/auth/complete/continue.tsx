"use client";
import { useEffect } from "react";
import { authPrimaryButtonClass } from "@/components/auth/auth-shell";
export function Continue({ href, label }: { href: string; label: string }) {
  useEffect(() => {
    const timer = setTimeout(() => window.location.replace(href), 2400);
    return () => clearTimeout(timer);
  }, [href]);
  return (
    <a className={authPrimaryButtonClass} href={href}>
      {label}
    </a>
  );
}
