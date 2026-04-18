"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { PageHero } from "@/components/page-hero";
import { useHelplytics } from "@/components/providers/helplytics-provider";

export default function ProfilePage() {
  const { currentUser, updateProfile } = useHelplytics();
  const [name, setName] = useState(currentUser?.name || "");
  const [location, setLocation] = useState(currentUser?.location || "");
  const [skills, setSkills] = useState(currentUser?.skills.join(", ") || "");
  const [interests, setInterests] = useState(currentUser?.interests.join(", ") || "");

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
        eyebrow="Profile"
        title={currentUser?.name || "Your profile"}
        description={`${currentUser?.role || "both"} - ${currentUser?.location || "Remote"}`}
      />

      <div className="app-two-column-wide">
        <section className="card">
          <p className="tiny-label">Public Profile</p>
          <h2>Skills and reputation</h2>
          <div className="stack">
            <div className="list-row"><span>Trust score</span><strong>{currentUser?.trustScore}%</strong></div>
            <div className="list-row"><span>Contributions</span><strong>{currentUser?.contributions}</strong></div>
            <div>
              <strong>Skills</strong>
              <div className="tag-row" style={{ marginTop: "0.7rem" }}>
                {currentUser?.skills.map((skill) => <span className="tag" key={skill}>{skill}</span>)}
              </div>
            </div>
            <div>
              <strong>Badges</strong>
              <div className="tag-row" style={{ marginTop: "0.7rem" }}>
                {currentUser?.badges.map((badge) => <span className="tag" key={badge}>{badge}</span>)}
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <p className="tiny-label">Edit Profile</p>
          <h2 style={{ fontSize: "3rem", lineHeight: 1.05 }}>Update your identity</h2>
          <div className="input-grid">
            <div className="field">
              <label>Name</label>
              <input value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className="field">
              <label>Location</label>
              <input value={location} onChange={(event) => setLocation(event.target.value)} />
            </div>
            <div className="field full">
              <label>Skills</label>
              <input value={skills} onChange={(event) => setSkills(event.target.value)} />
            </div>
            <div className="field full">
              <label>Interests</label>
              <input value={interests} onChange={(event) => setInterests(event.target.value)} />
            </div>
          </div>
          <button
            type="button"
            className="primary-button"
            style={{ marginTop: "1rem" }}
            onClick={() =>
              void updateProfile({
                name,
                location,
                skills: skills.split(",").map((item) => item.trim()).filter(Boolean),
                interests: interests.split(",").map((item) => item.trim()).filter(Boolean),
              })
            }
          >
            Save profile
          </button>
        </section>
      </div>
    </AppShell>
  );
}
