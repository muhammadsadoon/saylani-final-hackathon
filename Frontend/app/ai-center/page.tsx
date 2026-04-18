"use client";

import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { Tag } from "@/components/ui";

export default function AiCenterPage() {
  const { insights } = useHelplytics();

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/create-request", label: "Create Request" },
        { href: "/ai-center", label: "AI Center" },
      ]}
      compact
    >
      <PageHero
        eyebrow="AI Center"
        title="See what the platform intelligence is noticing."
        description="AI-like insights summarize demand trends, helper readiness, urgency signals, and request recommendations without relying on external APIs."
      />

      <div className="dashboard-grid">
        <article className="card">
          <p className="tiny-label">Trend Pulse</p>
          <h2>{insights.topCategory}</h2>
          <p className="muted">Most common support area based on active community requests.</p>
        </article>
        <article className="card">
          <p className="tiny-label">Urgency Watch</p>
          <h2>{insights.urgentOpenRequests}</h2>
          <p className="muted">Requests currently flagged high priority by the urgency detector.</p>
        </article>
        <article className="card">
          <p className="tiny-label">Mentor Pool</p>
          <h2>{insights.mentorPool}</h2>
          <p className="muted">Trusted helpers with strong response history and contribution signals.</p>
        </article>
      </div>

      <section className="card" style={{ marginTop: "1.5rem" }}>
        <p className="tiny-label">AI Recommendations</p>
        <h2>Requests needing attention</h2>
        <div className="stack">
          {insights.recommendedRequests.map((request) => (
            <article key={request.id} className="request-card">
              <h3>{request.title}</h3>
              <p>{request.aiSummary}</p>
              <div className="tag-row">
                <Tag>{request.category}</Tag>
                <Tag tone={request.urgency === "high" ? "hot" : "default"}>{request.urgency}</Tag>
              </div>
              <Link href={`/requests/${request.id}`} className="ghost-link" style={{ marginTop: "0.8rem" }}>
                Review request
              </Link>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
