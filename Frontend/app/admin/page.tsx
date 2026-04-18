"use client";

import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";

export default function AdminPage() {
  const { requests, users, notifications } = useHelplytics();

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/admin", label: "Admin" },
        { href: "/notifications", label: "Notifications" },
      ]}
      compact
    >
      <PageHero
        eyebrow="Admin Panel"
        title="Moderate request flow and community health."
        description="A lightweight control room for request volume, open issues, unread alerts, and overall ecosystem activity."
      />

      <div className="dashboard-grid">
        <article className="card">
          <p className="tiny-label">Open Requests</p>
          <h2>{requests.filter((request) => request.status === "open").length}</h2>
          <p className="muted">Current community asks waiting for action.</p>
        </article>
        <article className="card">
          <p className="tiny-label">Members</p>
          <h2>{users.length}</h2>
          <p className="muted">Registered users in the demo network.</p>
        </article>
        <article className="card">
          <p className="tiny-label">Unread Alerts</p>
          <h2>{notifications.filter((notification) => !notification.isRead).length}</h2>
          <p className="muted">Signals needing moderation or response.</p>
        </article>
      </div>

      <section className="card" style={{ marginTop: "1.5rem" }}>
        <p className="tiny-label">Moderation Queue</p>
        <h2>Requests to review</h2>
        <div className="stack">
          {requests.slice(0, 5).map((request) => (
            <article key={request.id} className="request-card">
              <div className="list-row">
                <strong>{request.title}</strong>
                <span>{request.status}</span>
              </div>
              <p className="muted" style={{ marginTop: "0.45rem" }}>{request.aiSummary}</p>
            </article>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
