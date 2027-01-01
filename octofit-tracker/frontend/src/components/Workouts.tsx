import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = { title: string; focus: string; reason: string };
const userEmail = 'mona@example.com';

function loadWorkoutSuggestions() {
  return getJson<{ suggestions: WorkoutSuggestion[] }>(
    `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
  ).then(({ suggestions }) => suggestions);
}

export default function Workouts() {
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      emptyMessage="No workout suggestions available."
      loadItems={loadWorkoutSuggestions}
      renderItem={(suggestion, index) => (
        <li className="list-group-item" key={`${suggestion.title}-${index}`}>
          <h3 className="h6">{suggestion.title}</h3>
          <p className="mb-1">Focus: {suggestion.focus}</p>
          <p className="mb-0">{suggestion.reason}</p>
        </li>
      )}
    />
  );
}
