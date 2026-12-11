import BallotClient from "./BallotClient";
import { getBallotData } from "./actions";

export const dynamic = "force-dynamic";

export default async function VotePage() {
  const { categories, votesByCategory, phoneBadge } = await getBallotData();

  return (
    <BallotClient
      initialCategories={categories}
      initialVotes={votesByCategory}
      phoneBadge={phoneBadge}
    />
  );
}