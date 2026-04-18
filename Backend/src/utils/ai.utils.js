const categoryRules = [
  {
    category: "Web Development",
    keywords: ["react", "frontend", "backend", "javascript", "css", "html", "node", "api", "portfolio"],
  },
  {
    category: "Design",
    keywords: ["figma", "design", "poster", "ui", "ux", "brand", "visual", "layout"],
  },
  {
    category: "Career",
    keywords: ["interview", "resume", "cv", "job", "internship", "career", "linkedin"],
  },
  {
    category: "Education",
    keywords: ["assignment", "exam", "quiz", "study", "school", "university", "learning"],
  },
  {
    category: "Community",
    keywords: ["volunteer", "event", "community", "outreach", "nonprofit", "support", "local"],
  },
];

const stopWords = new Set([
  "the",
  "and",
  "for",
  "with",
  "this",
  "that",
  "from",
  "into",
  "have",
  "need",
  "help",
  "about",
  "before",
  "after",
  "would",
  "could",
  "should",
  "please",
]);

export const detectUrgency = (text = "") => {
  const content = text.toLowerCase();

  if (/(urgent|asap|immediately|today|tonight|deadline|before tomorrow|emergency)/.test(content)) {
    return "high";
  }

  if (/(soon|this week|quickly|priority|fast)/.test(content)) {
    return "medium";
  }

  return "low";
};

export const categorizeText = (text = "") => {
  const content = text.toLowerCase();
  const match = categoryRules
    .map((rule) => ({
      category: rule.category,
      score: rule.keywords.reduce(
        (count, keyword) => count + (content.includes(keyword) ? 1 : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score)[0];

  return match?.score ? match.category : "Community";
};

export const suggestTags = (text = "") => {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3 && !stopWords.has(word));

  const frequencies = words.reduce((acc, word) => {
    acc[word] = (acc[word] || 0) + 1;
    return acc;
  }, {});

  const rankedWords = Object.entries(frequencies)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word[0].toUpperCase() + word.slice(1));

  return [...new Set(rankedWords)];
};

export const generateSummary = (text = "") => {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  if (!sentences.length) {
    return "No summary available yet.";
  }

  return sentences.slice(0, 2).join(" ");
};

export const buildRewriteSuggestion = ({ title = "", description = "", category = "", urgency = "" }) => {
  const summary = generateSummary(description);
  return `Request: ${title}. Category: ${category}. Priority: ${urgency}. Context: ${summary}`;
};

export const buildAiInsights = ({ title = "", description = "" }) => {
  const mergedText = `${title} ${description}`.trim();
  const suggestedCategory = categorizeText(mergedText);
  const suggestedTags = suggestTags(mergedText);
  const detectedUrgency = detectUrgency(mergedText);
  const aiSummary = generateSummary(description || title);
  const rewriteSuggestion = buildRewriteSuggestion({
    title,
    description,
    category: suggestedCategory,
    urgency: detectedUrgency,
  });

  return {
    suggestedCategory,
    suggestedTags,
    detectedUrgency,
    aiSummary,
    rewriteSuggestion,
  };
};
