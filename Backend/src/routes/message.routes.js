import express from "express";
import verifyAuthentication from "../middlewares/verifyAuth.js";
import { getMessagesByRequest, sendMessage } from "../controller/message.controller.js";

const router = express.Router();

router.use(verifyAuthentication);
router.route("/").post(sendMessage);
router.route("/request/:requestId").get(getMessagesByRequest);

export default router;
