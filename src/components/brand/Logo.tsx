import Link from "next/link";
import Image from "next/image";

export function LogoMark({
  size,
  priority,
}: {
  size: number;
  priority?: boolean;
}) {
  return (
    <Image
      src="/icons/futureflip-192.png"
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
      Future<span className="text-mic-gold">Flip</span>
    </Link>
  );
}
