import Request from "../models/request.model.js";
import User from "../models/user.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import { buildAiInsights } from "../utils/ai.utils.js";
import { createNotification } from "../utils/notification.utils.js";

export const createRequest = asyncHandler(async (req, res) => {
  const { title, description, tags = [], category, urgency, location } = req.body;

  if (!title || !description) {
    return res.status(400).json({
      success: false,
      message: "Title and description are required.",
    });
  }

  const ai = buildAiInsights({ title, description });

  const request = await Request.create({
    title,
    description,
    tags: tags.length ? tags : ai.suggestedTags,
    category: category || ai.suggestedCategory,
    urgency: urgency || ai.detectedUrgency,
    location: location || req.user?.location || "",
    createdBy: req.user.id,
    aiSummary: ai.aiSummary,
    aiMeta: {
      suggestedCategory: ai.suggestedCategory,
      suggestedTags: ai.suggestedTags,
      detectedUrgency: ai.detectedUrgency,
      rewriteSuggestion: ai.rewriteSuggestion,
    },
  });

  await createNotification({
    userId: req.user.id,
    type: "request_created",
    message: `Your request "${title}" is now live in the community feed.`,
    requestId: request._id,
    actorId: req.user.id,
  });

  res.status(201).json({ success: true, request });
});

export const getRequests = asyncHandler(async (req, res) => {
  const { category, urgency, skills, location, status } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (urgency) filter.urgency = urgency;
  if (status) filter.status = status;
  if (location) filter.location = new RegExp(location, "i");
  if (skills) {
    filter.tags = {
      $in: String(skills)
        .split(",")
        .map((skill) => skill.trim()),
    };
  }

  const requests = await Request.find(filter)
    .populate("createdBy", "name location trustScore skills")
    .populate("helpers", "name trustScore skills badges")
    .sort({ createdAt: -1 });

  res.json({ success: true, requests });
});

export const getRequestById = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id)
    .populate("createdBy", "name location trustScore skills badges interests")
    .populate("helpers", "name trustScore skills badges location");

  if (!request) {
    return res.status(404).json({ success: false, message: "Request not found." });
  }

  res.json({ success: true, request });
});

export const updateRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);

  if (!request) {
    return res.status(404).json({ success: false, message: "Request not found." });
  }

  if (String(request.createdBy) !== String(req.user.id) && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Not allowed." });
  }

  const allowedFields = ["title", "description", "category", "tags", "urgency", "location", "status"];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      request[field] = req.body[field];
    }
  });

  if (req.body.title !== undefined || req.body.description !== undefined) {
    const ai = buildAiInsights({
      title: request.title,
      description: request.description,
    });

    request.aiSummary = ai.aiSummary;
    request.aiMeta = {
      suggestedCategory: ai.suggestedCategory,
      suggestedTags: ai.suggestedTags,
      detectedUrgency: ai.detectedUrgency,
      rewriteSuggestion: ai.rewriteSuggestion,
    };

    if (!req.body.category) {
      request.category = request.category || ai.suggestedCategory;
    }

    if (!req.body.tags || !req.body.tags.length) {
      request.tags = request.tags.length ? request.tags : ai.suggestedTags;
    }

    if (!req.body.urgency) {
      request.urgency = request.urgency || ai.detectedUrgency;
    }
  }

  await request.save();

  const populatedRequest = await Request.findById(req.params.id)
    .populate("createdBy", "name location trustScore skills badges interests")
    .populate("helpers", "name trustScore skills badges location");

  res.json({
    success: true,
    message: "Request updated successfully.",
    request: populatedRequest,
  });
});

export const joinAsHelper = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);

  if (!request) {
    return res.status(404).json({ success: false, message: "Request not found." });
  }

  if (String(request.createdBy) === String(req.user.id)) {
    return res.status(400).json({
      success: false,
      message: "You cannot join your own request as a helper.",
    });
  }

  if (!request.helpers.some((helperId) => String(helperId) === String(req.user.id))) {
    request.helpers.push(req.user.id);
    await request.save();

    const helper = await User.findById(req.user.id);
    helper.trustScore = Math.min(100, helper.trustScore + 4);
    helper.contributions += 1;
    helper.addBadgeIfQualified();
    await helper.save({ validateBeforeSave: false });

    await createNotification({
      userId: request.createdBy,
      type: "helper_joined",
      message: `${helper.name} offered help on "${request.title}".`,
      requestId: request._id,
      actorId: helper._id,
    });
  }

  const populatedRequest = await Request.findById(req.params.id)
    .populate("createdBy", "name location trustScore skills")
    .populate("helpers", "name trustScore skills badges");

  res.json({ success: true, request: populatedRequest });
});

export const markAsSolved = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);

  if (!request) {
    return res.status(404).json({ success: false, message: "Request not found." });
  }

  if (String(request.createdBy) !== String(req.user.id) && req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Not allowed." });
  }

  request.status = "completed";
  await request.save();

  const owner = await User.findById(request.createdBy);
  if (owner) {
    owner.trustScore = Math.min(100, owner.trustScore + 3);
    owner.addBadgeIfQualified();
    await owner.save({ validateBeforeSave: false });
  }

  await Promise.all(
    request.helpers.map(async (helperId) => {
      const helper = await User.findById(helperId);
      if (!helper) return;
      helper.trustScore = Math.min(100, helper.trustScore + 8);
      helper.contributions += 1;
      helper.addBadgeIfQualified();
      await helper.save({ validateBeforeSave: false });
    }),
  );

  await Promise.all(
    request.helpers.map((helperId) =>
      createNotification({
        userId: helperId,
        type: "request_completed",
        message: `The request "${request.title}" was marked as solved.`,
        requestId: request._id,
        actorId: req.user.id,
      }),
    ),
  );

  res.json({ success: true, message: "Request marked as solved." });
});
