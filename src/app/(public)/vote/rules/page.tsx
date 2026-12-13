import type { Metadata } from "next";
import { PolicyDocument } from "@/components/public/policy-document";
import {
  votingRulesSections,
  votingRulesUpdated,
} from "@/content/voting-rules";

export const metadata: Metadata = {
  alternates: { canonical: "/vote/rules" },
  title: "Voting Rules and Regulations",
  description: `Voting Rules and Regulations for Future Flip Multimedia. Last updated ${votingRulesUpdated}.`,
};

export default function VotingRulesPage() {
  return (
    <PolicyDocument
      title="Voting Rules and Regulations"
      description={`Last updated ${votingRulesUpdated}.`}
      currentHref="/vote/rules"
      sections={votingRulesSections}
    />
  );
}
