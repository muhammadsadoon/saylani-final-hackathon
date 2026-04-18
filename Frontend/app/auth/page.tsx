"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useHelplytics } from "@/components/providers/helplytics-provider";
import type { UserRole } from "@/lib/types";

export default function AuthPage() {
  const router = useRouter();
  const { booted, login, signup } = useHelplytics();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [role, setRole] = useState<UserRole>("both");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!booted) return;
    setSubmitting(true);

    if (!email.trim() || !password.trim() || (mode === "signup" && !name.trim())) {
      setMessageType("error");
      setMessage("Required fields complete karo.");
      setSubmitting(false);
      return;
    }

    const action =
      mode === "login"
        ? await login({ email, password, role })
        : await signup({ name, email, password, role });

    setMessageType(action.ok ? "success" : "error");
    setMessage(action.message);

    if (action.ok) {
      if (mode === "login") {
        router.push("/dashboard");
      } else {
        router.push("/onboarding");
      }
    }

    setSubmitting(false);
  };

  return (
    <AppShell
      navItems={[
        { href: "/explore", label: "Explore" },
        { href: "/leaderboard", label: "Leaderboard" },
      ]}
      rightSlot={<span className="tiny-label" style={{ marginBottom: 0 }}>Community access</span>}
      compact
    >
      <div className="app-two-column-wide">
        <section className="dark-panel" style={{ minHeight: "640px" }}>
          <p className="tiny-label inverse">Community Access</p>
          <h1 className="hero-display" style={{ color: "white", maxWidth: "24rem" }}>Enter the support network.</h1>
          <p className="hero-copy" style={{ maxWidth: "28rem" }}>
            Choose a demo identity, set your role, and jump into a multi-page product flow designed for asking, offering, and tracking help with a premium interface.
          </p>
          <ul className="muted" style={{ color: "rgba(235,243,243,.86)", lineHeight: 1.8, paddingLeft: "1.3rem", marginTop: "1.4rem" }}>
            <li>Role-based entry for Need Help, Can Help, or Both</li>
            <li>Direct path into dashboard, requests, AI Center, and community feed</li>
            <li>Persistent session powered by Redux Persist</li>
          </ul>
          <div className="auth-meta">
            <div className="auth-meta-card">
              <p className="tiny-label inverse" style={{ marginBottom: ".35rem" }}>Security</p>
              <strong>Direct account access</strong>
            </div>
            <div className="auth-meta-card">
              <p className="tiny-label inverse" style={{ marginBottom: ".35rem" }}>Session</p>
              <strong>JWT-backed login</strong>
            </div>
            <div className="auth-meta-card">
              <p className="tiny-label inverse" style={{ marginBottom: ".35rem" }}>Flow</p>
              <strong>Onboarding ready</strong>
            </div>
          </div>
        </section>

        <section className="card auth-panel" style={{ padding: "2rem 2rem 1.8rem" }}>
          <p className="tiny-label">Login / Signup</p>
          <h2 style={{ fontSize: "3rem", lineHeight: 1 }}>Authenticate your community profile</h2>
          <div className="button-row" style={{ marginBottom: "1rem" }}>
            <button type="button" className={mode === "login" ? "primary-button" : "secondary-button"} onClick={() => setMode("login")}>
              Login
            </button>
            <button type="button" className={mode === "signup" ? "primary-button" : "secondary-button"} onClick={() => setMode("signup")}>
              Signup
            </button>
          </div>
          <form className="stack" onSubmit={onSubmit}>
            <div className="field">
              <label>Role selection</label>
              <select value={role} onChange={(event) => setRole(event.target.value as UserRole)}>
                <option value="need_help">Need Help</option>
                <option value="can_help">Can Help</option>
                <option value="both">Both</option>
              </select>
            </div>
            {mode === "signup" ? (
              <div className="field">
                <label>Name</label>
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" />
              </div>
            ) : null}
            <div className="input-grid">
              <div className="field">
                <label>Email</label>
                <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
              </div>
              <div className="field">
                <label>Password</label>
                <div className="password-inline">
                  <input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
            <button type="submit" className="primary-button" disabled={submitting}>
              {submitting ? "Please wait..." : mode === "login" ? "Continue to dashboard" : "Create account"}
            </button>
          </form>
          {message ? <div className={`status-banner${messageType === "error" ? " error" : ""}`} style={{ marginTop: "1rem" }}>{message}</div> : null}
        </section>
      </div>
    </AppShell>
  );
}
