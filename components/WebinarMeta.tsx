import { Clock, Person } from "./Icons";

export function Tags({ tags, minutes }: { tags: string[]; minutes: number }) {
  return (
    <div className="tags">
      {tags.map((t) => <span key={t} className="tag">{t}</span>)}
      <span className="mins"><Clock /> {minutes} minutes</span>
    </div>
  );
}

export function Speakers({ count }: { count: number }) {
  return (
    <div className="speakers">
      <strong>Speakers:</strong>
      <span className="avatars">
        {Array.from({ length: count }, (_, i) => <span key={i} className="avatar"><Person /></span>)}
      </span>
    </div>
  );
}
