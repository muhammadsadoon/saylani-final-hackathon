import Message from "../models/message.model.js";
import Request from "../models/request.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import { createNotification } from "../utils/notification.utils.js";

export const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, requestId, message } = req.body;

  if (!receiverId || !requestId || !message) {
    return res.status(400).json({
      success: false,
      message: "receiverId, requestId and message are required.",
    });
  }

  const request = await Request.findById(requestId);

  if (!request) {
    return res.status(404).json({ success: false, message: "Request not found." });
  }

  const newMessage = await Message.create({
    senderId: req.user.id,
    receiverId,
    requestId,
    message,
  });

  await createNotification({
    userId: receiverId,
    type: "new_message",
    message: `You received a new message on "${request.title}".`,
    requestId,
    actorId: req.user.id,
  });

  const populatedMessage = await Message.findById(newMessage._id)
    .populate("senderId", "name")
    .populate("receiverId", "name");

  res.status(201).json({ success: true, message: populatedMessage });
});

export const getMessagesByRequest = asyncHandler(async (req, res) => {
  const messages = await Message.find({ requestId: req.params.requestId })
    .populate("senderId", "name")
    .populate("receiverId", "name")
    .sort({ createdAt: 1 });

  res.json({ success: true, messages });
});
