"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { CardTitle, StatCard, Tag } from "@/components/ui";
import type { HelpRequest } from "@/lib/types";

export default function DashboardPage() {
  const { currentUser, requests, updateRequest } = useHelplytics();
  const [editingId, setEditingId] = useState("");
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
    urgency: "medium" as "low" | "medium" | "high",
  });

  const createdByMe = requests.filter((request) => request.createdBy === currentUser?.id);
  const helpedByMe = requests.filter((request) => request.helpers.includes(currentUser?.id || ""));
  const completed = createdByMe.filter((request) => request.status === "completed");

  const startEdit = (request: HelpRequest) => {
    setEditingId(request.id);
    setEditForm({
      title: request.title,
      description: request.description,
      category: request.category,
      tags: request.tags.join(", "),
      urgency: request.urgency,
    });
  };

  const saveEdit = async () => {
    if (!editingId) return;

    await updateRequest(editingId, {
      title: editForm.title,
      description: editForm.description,
      category: editForm.category,
      tags: editForm.tags.split(",").map((item) => item.trim()).filter(Boolean),
      urgency: editForm.urgency,
    });

    setEditingId("");
  };

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/explore", label: "Explore" },
        { href: "/leaderboard", label: "Leaderboard" },
        { href: "/ai-center", label: "AI Center" },
      ]}
      compact
    >
      <PageHero
        eyebrow="Dashboard"
        title={`Welcome back, ${currentUser?.name?.split(" ")[0] || "friend"}.`}
        description="Yahan sirf aap ki created issues show hongi, taa ke aap unhein track bhi kar sako aur zarurat par edit bhi kar sako."
        actions={
          <div className="button-row">
            <Link href="/create-request" className="primary-button">
              Create request
            </Link>
            <Link href="/explore" className="secondary-button">
              Explore public issues
            </Link>
          </div>
        }
      />

      <div className="dashboard-grid">
        <StatCard label="My Issues" value={createdByMe.length} caption="Issues jo aap ne create ki hain." />
        <StatCard label="Helping" value={helpedByMe.length} caption="Issues jahan aap helper ke tor par maujood ho." />
        <StatCard label="Completed" value={completed.length} caption="Aap ki solved issues." />
      </div>

      <div className="section-grid">
        <section className="card">
          <CardTitle eyebrow="My Public Issues" title="Only your published issues" actionHref="/create-request" actionLabel="Create new" />
          <div className="stack">
            {createdByMe.length ? (
              createdByMe.map((request) => (
                <article key={request.id} className="request-card">
                  <div className="tag-row">
                    <Tag>{request.category}</Tag>
                    <Tag tone={request.urgency === "high" ? "hot" : "default"}>{request.urgency}</Tag>
                    <Tag tone={request.status === "completed" ? "success" : "default"}>{request.status}</Tag>
                  </div>
                  <h3>{request.title}</h3>
                  <p>{request.aiSummary || request.description}</p>
                  <div className="request-meta">
                    <span>{request.location}</span>
                    <div className="button-row">
                      <Link href={`/requests/${request.id}`} className="ghost-link">
                        Open details
                      </Link>
                      <button type="button" className="secondary-button" onClick={() => startEdit(request)}>
                        Edit issue
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">Abhi aap ne koi public issue create nahi kiya.</div>
            )}
          </div>
        </section>

        <section className="stack">
          <article className="card">
            <CardTitle eyebrow="Edit Issue" title={editingId ? "Update your issue" : "Select an issue to edit"} />
            {editingId ? (
              <div className="stack">
                <div className="field">
                  <label>Title</label>
                  <input value={editForm.title} onChange={(event) => setEditForm((current) => ({ ...current, title: event.target.value }))} />
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea value={editForm.description} onChange={(event) => setEditForm((current) => ({ ...current, description: event.target.value }))} />
                </div>
                <div className="field">
                  <label>Category</label>
                  <input value={editForm.category} onChange={(event) => setEditForm((current) => ({ ...current, category: event.target.value }))} />
                </div>
                <div className="field">
                  <label>Tags</label>
                  <input value={editForm.tags} onChange={(event) => setEditForm((current) => ({ ...current, tags: event.target.value }))} />
                </div>
                <div className="field">
                  <label>Urgency</label>
                  <select value={editForm.urgency} onChange={(event) => setEditForm((current) => ({ ...current, urgency: event.target.value as "low" | "medium" | "high" }))}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="button-row">
                  <button type="button" className="primary-button" onClick={() => void saveEdit()}>
                    Save changes
                  </button>
                  <button type="button" className="secondary-button" onClick={() => setEditingId("")}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="empty-state">Apni issue ko edit karne ke liye left side se `Edit issue` select karo.</div>
            )}
          </article>

          <article className="card">
            <CardTitle eyebrow="Quick Actions" title="Move support forward" />
            <div className="stack">
              <Link href="/requests" className="secondary-button">Open my issues</Link>
              <Link href="/messages" className="secondary-button">Respond to discussions</Link>
              <Link href="/leaderboard" className="secondary-button">See public community</Link>
            </div>
          </article>
        </section>
      </div>
    </AppShell>
  );
}
