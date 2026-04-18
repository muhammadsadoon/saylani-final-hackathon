import type { HelpRequest, PlatformUser, Urgency } from "./types";

const categoryMap = [
  { category: "Web Development", keywords: ["react", "javascript", "frontend", "backend", "node", "api", "portfolio", "css"] },
  { category: "Design", keywords: ["figma", "poster", "design", "layout", "ui", "ux", "brand"] },
  { category: "Career", keywords: ["interview", "resume", "internship", "career", "job", "linkedin"] },
  { category: "Education", keywords: ["assignment", "quiz", "study", "university", "exam"] },
  { category: "Community", keywords: ["volunteer", "community", "event", "support", "outreach"] },
];

export function detectUrgency(text: string): Urgency {
  const value = text.toLowerCase();
  if (/(urgent|asap|immediately|deadline|before tomorrow|tonight|today)/.test(value)) return "high";
  if (/(soon|quick|this week|priority)/.test(value)) return "medium";
  return "low";
}

export function categorizeRequest(text: string) {
  const normalized = text.toLowerCase();
  const winner = categoryMap
    .map((entry) => ({
      category: entry.category,
      score: entry.keywords.reduce((total, keyword) => total + (normalized.includes(keyword) ? 1 : 0), 0),
    }))
    .sort((a, b) => b.score - a.score)[0];

  return winner?.score ? winner.category : "Community";
}

export function suggestTags(text: string) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3);

  return [...new Set(words)].slice(0, 5).map((word) => word[0].toUpperCase() + word.slice(1));
}

export function summarizeText(text: string) {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.slice(0, 2).join(" ") || "Summary will appear once more context is added.";
}

export function generateRequestAi(title: string, description: string) {
  const composite = `${title} ${description}`.trim();
  const category = categorizeRequest(composite);
  const urgency = detectUrgency(composite);
  const tags = suggestTags(composite);
  const summary = summarizeText(description || title);

  return {
    category,
    urgency,
    tags,
    summary,
    rewrite:
      description.trim().length > 0
        ? `State the challenge, your current progress, timeline, and exact support needed. Suggested opening: "${title} - I need help with ${summary.toLowerCase()}"`
        : "Start describing the challenge to generate a stronger version.",
  };
}

export function getAiCenterInsights(requests: HelpRequest[], users: PlatformUser[]) {
  const categories = requests.reduce<Record<string, number>>((acc, request) => {
    acc[request.category] = (acc[request.category] || 0) + 1;
    return acc;
  }, {});

  const skills = requests.reduce<Record<string, number>>((acc, request) => {
    request.tags.forEach((tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
    });
    return acc;
  }, {});

  const trustedHelpers = users
    .filter((user) => user.role !== "need_help")
    .sort((a, b) => b.trustScore - a.trustScore)
    .slice(0, 3);

  return {
    topCategory: Object.entries(categories).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Community",
    urgentOpenRequests: requests.filter((request) => request.urgency === "high" && request.status === "open").length,
    mentorPool: trustedHelpers.length,
    trendingSkills: Object.entries(skills)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6),
    recommendedRequests: requests
      .filter((request) => request.status === "open")
      .sort((a, b) => (a.urgency === "high" ? -1 : 1) - (b.urgency === "high" ? -1 : 1))
      .slice(0, 4),
  };
}
