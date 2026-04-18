import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";

export function StatCard({
  label,
  value,
  caption,
}: {
  label: string;
  value: string | number;
  caption: string;
}) {
  return (
    <article className="card stat-card">
      <p className="tiny-label">{label}</p>
      <h3>{value}</h3>
      <p className="muted">{caption}</p>
    </article>
  );
}

export function Tag({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "hot" | "success" }) {
  return <span className={cn("tag", tone === "hot" && "tag-hot", tone === "success" && "tag-success")}>{children}</span>;
}

export function CardTitle({ eyebrow, title, actionHref, actionLabel }: { eyebrow: string; title: string; actionHref?: string; actionLabel?: string }) {
  return (
    <div className="card-title-row">
      <div>
        <p className="tiny-label">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {actionHref && actionLabel ? (
        <Link href={actionHref} className="ghost-link">
          {actionLabel}
          <ArrowRight size={16} />
        </Link>
      ) : null}
    </div>
  );
}

export function UserChip({
  name,
  detail,
  score,
}: {
  name: string;
  detail: string;
  score?: string | number;
}) {
  return (
    <div className="user-chip">
      <div className="user-chip-avatar">{getInitials(name)}</div>
      <div className="user-chip-copy">
        <strong>{name}</strong>
        <span>{detail}</span>
      </div>
      {score ? <span className="score-pill">Trust {score}%</span> : null}
    </div>
  );
}
