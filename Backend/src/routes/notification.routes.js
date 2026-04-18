import express from "express";
import verifyAuthentication from "../middlewares/verifyAuth.js";
import {
  getNotifications,
  markNotificationAsRead,
} from "../controller/notification.controller.js";

const router = express.Router();

router.use(verifyAuthentication);
router.route("/").get(getNotifications);
router.route("/:id/read").patch(markNotificationAsRead);

export default router;
