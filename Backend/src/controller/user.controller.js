import User from "../models/user.model.js";
import Request from "../models/request.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import { suggestTags } from "../utils/ai.utils.js";

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found." });
  }

  const [createdRequests, helpedRequests, completedRequests] = await Promise.all([
    Request.countDocuments({ createdBy: user._id }),
    Request.countDocuments({ helpers: user._id }),
    Request.countDocuments({ createdBy: user._id, status: "completed" }),
  ]);

  res.json({
    success: true,
    user,
    stats: {
      createdRequests,
      helpedRequests,
      completedRequests,
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ["name", "location", "skills", "interests", "bio", "role"];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (!updates.skills?.length && req.body.bio) {
    updates.skills = suggestTags(req.body.bio).slice(0, 6);
  }

  updates.onboardingCompleted = true;

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true,
  }).select("-password");

  res.json({ success: true, user });
});
