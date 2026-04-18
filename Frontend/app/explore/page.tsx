"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { Tag } from "@/components/ui";

export default function ExplorePage() {
  const { currentUser, requests, getUserById } = useHelplytics();
  const [category, setCategory] = useState("");
  const [urgency, setUrgency] = useState("");
  const [skills, setSkills] = useState("");
  const [location, setLocation] = useState("");

  const preferredSkills = currentUser?.skills || [];
  const preferredCategories = Array.from(new Set([
    category,
    ...preferredSkills.map((skill) => skill.trim()).filter(Boolean),
  ])).filter(Boolean);

  const filteredRequests = useMemo(() => {
    const matches = requests.filter((request) => {
      const categoryMatch =
        !preferredCategories.length ||
        preferredCategories.some((item) =>
          request.category.toLowerCase().includes(item.toLowerCase()) ||
          request.tags.some((tag) => tag.toLowerCase().includes(item.toLowerCase())),
        );
      const urgencyMatch = !urgency || request.urgency === urgency;
      const skillsMatch =
        !skills || request.tags.join(" ").toLowerCase().includes(skills.toLowerCase());
      const locationMatch =
        !location || request.location.toLowerCase().includes(location.toLowerCase());
      return categoryMatch && urgencyMatch && skillsMatch && locationMatch;
    });

    if (category || skills || urgency || location || preferredSkills.length) {
      return matches;
    }

    return [...requests].sort(() => Math.random() - 0.5);
  }, [category, location, preferredCategories, preferredSkills.length, requests, skills, urgency]);

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/explore", label: "Explore" },
        { href: "/leaderboard", label: "Leaderboard" },
        { href: "/notifications", label: "Notifications" },
      ]}
      compact
    >
      <PageHero
        eyebrow="Explore / Feed"
        title="Browse help requests with smart community context."
        description="Agar aap ne profile mein skills/category di hui hai to explore unhi se relevant issues show karega. Agar koi category select na ho to random public issues show honge."
      />

      <div className="app-two-column">
        <section className="card">
          <p className="tiny-label">Filters</p>
          <h2>Refine the feed</h2>
          <div className="stack">
            <div className="field">
              <label>Category / Skill preference</label>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">Use my profile skills / random</option>
                <option value="Web Development">Web Development</option>
                <option value="Design">Design</option>
                <option value="Career">Career</option>
                <option value="Community">Community</option>
              </select>
            </div>
            <div className="field">
              <label>Urgency</label>
              <select value={urgency} onChange={(event) => setUrgency(event.target.value)}>
                <option value="">All urgency levels</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="field">
              <label>Extra skill search</label>
              <input value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="React, Figma, Git/GitHub" />
            </div>
            <div className="field">
              <label>Location</label>
              <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Karachi, Lahore, Remote" />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="feed-list">
            {filteredRequests.map((request) => {
              const author = getUserById(request.createdBy);
              return (
                <article key={request.id} className="request-card">
                  <div className="tag-row">
                    <Tag>{request.category}</Tag>
                    <Tag tone={request.urgency === "high" ? "hot" : "default"}>{request.urgency}</Tag>
                    <Tag tone={request.status === "completed" ? "success" : "default"}>{request.status}</Tag>
                  </div>
                  <h3>{request.title}</h3>
                  <p>{request.description}</p>
                  <div className="tag-row">
                    {request.tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </div>
                  <div className="request-meta">
                    <span>{author?.name} | {request.location} | {request.helpers.length} helper interested</span>
                    <Link href={`/requests/${request.id}`} className="ghost-link">
                      Open details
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
