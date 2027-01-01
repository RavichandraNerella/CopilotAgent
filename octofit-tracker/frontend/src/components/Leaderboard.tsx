import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

function loadLeaderboard() {
  return getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard').then(({ leaderboard }) => leaderboard);
}

export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      emptyMessage="No leaderboard scores yet."
      loadItems={loadLeaderboard}
      renderItem={(entry) => (
        <li className="list-group-item" key={entry.rank}>
          {entry.rank}. {entry.teamName}: {entry.totalPoints} points
        </li>
      )}
    />
  );
}
