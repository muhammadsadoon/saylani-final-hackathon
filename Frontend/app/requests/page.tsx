"use client";

import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { Tag } from "@/components/ui";

export default function RequestsPage() {
  const { currentUser, requests, getUserById } = useHelplytics();

  const createdRequests = requests.filter((request) => request.createdBy === currentUser?.id);
  const helpingRequests = requests.filter((request) => request.helpers.includes(currentUser?.id || ""));

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/requests", label: "Requests" },
        { href: "/create-request", label: "Create Request" },
        { href: "/messages", label: "Messages" },
      ]}
      compact
    >
      <PageHero
        eyebrow="Requests Hub"
        title="Track what you asked for and where you are helping."
        description="A dedicated route for your created requests, joined requests, and direct entry into request detail screens."
        actions={
          <div className="button-row">
            <Link href="/create-request" className="primary-button">Create request</Link>
            <Link href="/explore" className="secondary-button">Browse all requests</Link>
          </div>
        }
      />

      <div className="app-two-column-wide">
        <section className="card">
          <p className="tiny-label">Created by You</p>
          <h2>Your published requests</h2>
          <div className="feed-list">
            {createdRequests.length ? (
              createdRequests.map((request) => (
                <article key={request.id} className="request-card">
                  <div className="tag-row">
                    <Tag>{request.category}</Tag>
                    <Tag tone={request.urgency === "high" ? "hot" : "default"}>{request.urgency}</Tag>
                    <Tag tone={request.status === "completed" ? "success" : "default"}>{request.status}</Tag>
                  </div>
                  <h3>{request.title}</h3>
                  <p>{request.aiSummary}</p>
                  <div className="request-meta">
                    <span>{request.location}</span>
                    <Link href={`/requests/${request.id}`} className="ghost-link">Open detail</Link>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">You have not published a request yet.</div>
            )}
          </div>
        </section>

        <section className="card">
          <p className="tiny-label">Helping Queue</p>
          <h2>Requests you joined</h2>
          <div className="feed-list">
            {helpingRequests.length ? (
              helpingRequests.map((request) => {
                const owner = getUserById(request.createdBy);
                return (
                  <article key={request.id} className="request-card">
                    <div className="tag-row">
                      {request.tags.slice(0, 3).map((tag) => (
                        <Tag key={tag}>{tag}</Tag>
                      ))}
                    </div>
                    <h3>{request.title}</h3>
                    <p>{owner?.name || "Community member"} | {request.location}</p>
                    <div className="request-meta">
                      <span>{request.helpers.length} helpers involved</span>
                      <Link href={`/requests/${request.id}`} className="ghost-link">Open detail</Link>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="empty-state">You have not joined any request yet.</div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
