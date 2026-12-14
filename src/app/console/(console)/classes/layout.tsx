import { Network } from "@/components/live/network";
export default function ClassesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Network />
      {children}
    </>
  );
}
