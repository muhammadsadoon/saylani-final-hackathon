import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  actions,
  compact = false,
  chips,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
  compact?: boolean;
  chips?: React.ReactNode;
}) {
  return (
    <section className={cn("hero-band", compact && "hero-band-compact")}>
      <div>
        <p className="tiny-label inverse">{eyebrow}</p>
        {chips ? <div className="hero-chip-row">{chips}</div> : null}
        <h1 className="hero-title">{title}</h1>
        <p className="hero-copy">{description}</p>
      </div>
      {actions ? <div className="hero-actions">{actions}</div> : null}
    </section>
  );
}
