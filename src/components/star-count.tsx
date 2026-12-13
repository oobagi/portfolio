import { Star } from "lucide-react";

export function StarCount({ count }: { count: number }) {
  if (count <= 0) return null;
  const label = `${count} GitHub ${count === 1 ? "star" : "stars"}`;
  return (
    <span className="star-count" role="img" aria-label={label} title={label}>
      <Star aria-hidden="true" />
      {count}
    </span>
  );
}
