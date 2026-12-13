import { VoteShell } from "@/components/public/vote/vote-shell";
export const metadata = {
  title: "Voting round",
  robots: { index: false, follow: true },
};
export default async function RoundPage({
  params,
}: {
  params: Promise<{ roundId: string }>;
}) {
  return <VoteShell id={(await params).roundId} />;
}
