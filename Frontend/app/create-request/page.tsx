"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { generateRequestAi } from "@/lib/ai";

export default function CreateRequestPage() {
  const router = useRouter();
  const { createRequest } = useHelplytics();
  const [title, setTitle] = useState("Need review on my JavaScript quiz app before submission");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("JavaScript, Debugging, Review");
  const [category, setCategory] = useState("");
  const [urgency, setUrgency] = useState<"low" | "medium" | "high">("high");

  const ai = useMemo(() => generateRequestAi(title, description), [description, title]);

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/explore", label: "Explore" },
        { href: "/create-request", label: "Create Request" },
      ]}
      compact
    >
      <PageHero
        eyebrow="Create Request"
        title="Turn a rough problem into a clear help request."
        description="Use built-in AI suggestions for category, urgency, tags, and a stronger description rewrite before publishing to the community feed."
      />

      <div className="app-two-column-wide">
        <section className="card">
          <div className="input-grid">
            <div className="field full">
              <label>Title</label>
              <input value={title} onChange={(event) => setTitle(event.target.value)} />
            </div>
            <div className="field full">
              <label>Description</label>
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Explain the challenge, your current progress, deadline, and what kind of help would be useful." />
            </div>
            <div className="field">
              <label>Tags</label>
              <input value={tags} onChange={(event) => setTags(event.target.value)} />
            </div>
            <div className="field">
              <label>Category</label>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">Auto detect</option>
                <option value="Web Development">Web Development</option>
                <option value="Design">Design</option>
                <option value="Career">Career</option>
                <option value="Community">Community</option>
              </select>
            </div>
            <div className="field">
              <label>Urgency</label>
              <select value={urgency} onChange={(event) => setUrgency(event.target.value as "low" | "medium" | "high")}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="button-row" style={{ marginTop: "1rem" }}>
            <button type="button" className="secondary-button" onClick={() => {
              setCategory(ai.category);
              setUrgency(ai.urgency);
              setTags(ai.tags.join(", "));
              if (!description) {
                setDescription(ai.rewrite);
              }
            }}>
              Apply AI suggestions
            </button>
            <button
              type="button"
              className="primary-button"
              onClick={() => {
                void createRequest({
                  title,
                  description,
                  tags: tags.split(",").map((item) => item.trim()).filter(Boolean),
                  category,
                  urgency,
                }).then((created) => {
                  router.push(`/requests/${created.id}`);
                });
              }}
            >
              Publish request
            </button>
          </div>
        </section>

        <section className="card" style={{ minHeight: "475px" }}>
          <p className="tiny-label">AI Assistant</p>
          <h2 style={{ fontSize: "3rem", lineHeight: 1.05 }}>Smart request guidance</h2>
          <div className="stack">
            <div className="list-row">
              <span>Suggested category</span>
              <strong>{category || ai.category}</strong>
            </div>
            <div className="list-row">
              <span>Detected urgency</span>
              <strong>{ai.urgency}</strong>
            </div>
            <div className="list-row">
              <span>Suggested tags</span>
              <strong>{description ? ai.tags.join(", ") : "Add more detail for smarter tags"}</strong>
            </div>
            <div className="list-row" style={{ alignItems: "flex-start" }}>
              <span>Rewrite suggestion</span>
              <strong style={{ maxWidth: "18rem", textAlign: "right" }}>{ai.rewrite}</strong>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
