import Request from "../models/request.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildAiInsights } from "../utils/ai.utils.js";

export const analyzeRequest = asyncHandler(async (req, res) => {
  const { title = "", description = "" } = req.body;

  if (!title && !description) {
    return res.status(400).json({
      success: false,
      message: "Title or description is required for AI analysis.",
    });
  }

  const insights = buildAiInsights({ title, description });
  res.json({ success: true, insights });
});

export const getAiCenterInsights = asyncHandler(async (_req, res) => {
  const requests = await Request.find().select("category tags urgency status helpers createdAt");

  const popularCategories = {};
  const trendingSkills = {};
  let urgentCount = 0;
  let activeHelpers = 0;

  requests.forEach((request) => {
    popularCategories[request.category] = (popularCategories[request.category] || 0) + 1;
    request.tags.forEach((tag) => {
      trendingSkills[tag] = (trendingSkills[tag] || 0) + 1;
    });
    if (request.urgency === "high" && request.status === "open") urgentCount += 1;
    activeHelpers += request.helpers.length;
  });

  res.json({
    success: true,
    insights: {
      popularCategories: Object.entries(popularCategories)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([label, value]) => ({ label, value })),
      trendingSkills: Object.entries(trendingSkills)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([label, value]) => ({ label, value })),
      urgentOpenRequests: urgentCount,
      activeHelpers,
    },
  });
});
