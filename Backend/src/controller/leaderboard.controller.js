import User from "../models/user.model.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getLeaderboard = asyncHandler(async (_req, res) => {
  const users = await User.find({ role: { $ne: "admin" } })
    .select("name location trustScore badges contributions skills")
    .sort({ trustScore: -1, contributions: -1, createdAt: 1 })
    .limit(10);

  res.json({ success: true, users });
});
