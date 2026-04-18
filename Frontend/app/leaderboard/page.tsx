"use client";

import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { Tag } from "@/components/ui";

export default function LeaderboardPage() {
  const { users, requests, getUserById } = useHelplytics();
  const ranked = [...users].sort((a, b) => b.trustScore - a.trustScore);
  const publicIssues = [...requests].filter((request) => request.status === "open").slice(0, 6);

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/explore", label: "Explore" },
        { href: "/leaderboard", label: "Leaderboard" },
      ]}
      compact
    >
      <PageHero
        eyebrow="Leaderboard"
        title="Recognize the people who keep the community moving."
        description="Yahan helpers bhi visible hain aur public issues bhi, taa ke dusray users detail page par ja kar discuss kar saken."
      />

      <div className="app-two-column-wide">
        <section className="card">
          <p className="tiny-label">Top Helpers</p>
          <h2>Rankings</h2>
          <div className="stack">
            {ranked.map((user, index) => (
              <article key={user.id} className="ranking-row">
                <div className="list-row">
                  <div>
                    <strong>#{index + 1} {user.name}</strong>
                    <p className="muted" style={{ marginTop: "0.45rem" }}>{user.skills.join(", ")}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <strong>{user.trustScore}%</strong>
                    <p className="muted" style={{ marginTop: "0.45rem" }}>{user.contributions} contributions</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="card">
          <p className="tiny-label">Public Issues</p>
          <h2>Open issues to discuss</h2>
          <div className="stack">
            {publicIssues.map((request) => {
              const author = getUserById(request.createdBy);
              return (
                <article key={request.id} className="request-card">
                  <div className="tag-row">
                    <Tag>{request.category}</Tag>
                    <Tag tone={request.urgency === "high" ? "hot" : "default"}>{request.urgency}</Tag>
                  </div>
                  <h3>{request.title}</h3>
                  <p>{request.aiSummary || request.description}</p>
                  <div className="request-meta">
                    <span>{author?.name || "Community member"}</span>
                    <Link href={`/requests/${request.id}`} className="ghost-link">
                      Open detail & discuss
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
