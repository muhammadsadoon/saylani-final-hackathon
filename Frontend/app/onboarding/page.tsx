"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import { suggestTags } from "@/lib/ai";

export default function OnboardingPage() {
  const router = useRouter();
  const { currentUser, updateProfile } = useHelplytics();
  const [name, setName] = useState(currentUser?.name || "");
  const [location, setLocation] = useState(currentUser?.location || "");
  const [skills, setSkills] = useState(currentUser?.skills.join(", ") || "");
  const [interests, setInterests] = useState(currentUser?.interests.join(", ") || "");
  const [bio, setBio] = useState(currentUser?.bio || "");

  const aiSuggestions = useMemo(() => suggestTags(`${bio} ${skills} ${interests}`), [bio, interests, skills]);

  return (
    <AppShell
      navItems={[
        { href: "/dashboard", label: "Dashboard" },
        { href: "/onboarding", label: "Onboarding" },
        { href: "/profile", label: "Profile" },
      ]}
      compact
    >
      <PageHero
        eyebrow="Onboarding"
        title="Shape a profile the community can trust."
        description="Tell the platform what you know, what you care about, and where you're located. The AI helper suggests skills and interests from your context."
      />

      <div className="app-two-column-wide">
        <section className="card">
          <p className="tiny-label">Identity Setup</p>
          <h2>Build your support signature</h2>
          <div className="input-grid">
            <div className="field">
              <label>Name</label>
              <input value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className="field">
              <label>Location</label>
              <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Karachi" />
            </div>
            <div className="field full">
              <label>Skills</label>
              <input value={skills} onChange={(event) => setSkills(event.target.value)} placeholder="Figma, HTML/CSS, Mentoring" />
            </div>
            <div className="field full">
              <label>Interests</label>
              <input value={interests} onChange={(event) => setInterests(event.target.value)} placeholder="Hackathons, Community Building" />
            </div>
            <div className="field full">
              <label>About you</label>
              <textarea value={bio} onChange={(event) => setBio(event.target.value)} placeholder="What kind of problems do you like helping with?" />
            </div>
          </div>
          <div className="button-row" style={{ marginTop: "1rem" }}>
            <button
              type="button"
              className="primary-button"
              onClick={() => {
                void updateProfile({
                  name,
                  location,
                  skills: skills.split(",").map((item) => item.trim()).filter(Boolean),
                  interests: interests.split(",").map((item) => item.trim()).filter(Boolean),
                  bio,
                }).then(() => {
                  router.push("/dashboard");
                });
              }}
            >
              Save and continue
            </button>
          </div>
        </section>

        <section className="card">
          <p className="tiny-label">AI Suggestions</p>
          <h2>Signals pulled from your profile</h2>
          <div className="stack">
            <div className="request-card">
              <strong>Suggested skills</strong>
              <div className="tag-row" style={{ marginTop: "0.75rem" }}>
                {aiSuggestions.map((suggestion) => (
                  <span key={suggestion} className="tag">{suggestion}</span>
                ))}
              </div>
            </div>
            <div className="request-card">
              <strong>Suggested interest framing</strong>
              <p className="muted" style={{ marginTop: "0.5rem" }}>
                Highlight community work, creative practice, and support areas so helpers understand both your capability and your intent.
              </p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
