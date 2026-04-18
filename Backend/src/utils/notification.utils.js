import Notification from "../models/notification.model.js";

export const createNotification = async ({
  userId,
  type,
  message,
  requestId = null,
  actorId = null,
}) => {
  return Notification.create({
    userId,
    type,
    message,
    metadata: {
      requestId,
      actorId,
    },
  });
};
