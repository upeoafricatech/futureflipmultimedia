"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { Brand } from "@/lib/brand";
import Link from "next/link";
import Image from "next/image";

const Branding = createContext<Brand | null>(null);
export function BrandProvider({
  value,
  children,
}: {
  value: Brand;
  children: ReactNode;
}) {
  return <Branding.Provider value={value}>{children}</Branding.Provider>;
}

export function Wordmark({
  children,
  large = false,
}: {
  children: ReactNode;
  large?: boolean;
}) {
  const brand = useContext(Branding);
  const [broken, fail] = useState("");
  const logo = brand?.logo;
  if (!logo || broken === logo) return children;
  return (
    <Image
      src={logo}
      alt="FutureFlip"
      width={large ? 260 : 154}
      height={large ? 72 : 40}
      className={
        large
          ? "mx-auto h-16 w-auto max-w-full object-contain"
          : "h-9 w-auto max-w-28 object-contain sm:max-w-36"
      }
      onError={() => fail(logo)}
    />
  );
}

export function LogoMark({
  size,
  priority,
}: {
  size: number;
  priority?: boolean;
}) {
  return (
    <Image
      src={useContext(Branding)?.small || "/icons/futureflip-192.png"}
      alt="FutureFlip"
      width={size}
      height={size}
      priority={priority}
    />
  );
}

export function Logo({
  href,
  onClick,
}: {
  href: string;
  variant: "light";
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="text-xl font-semibold tracking-tight text-white"
    >
      <Wordmark>
        Future<span className="text-mic-gold">Flip</span>
      </Wordmark>
    </Link>
  );
}
