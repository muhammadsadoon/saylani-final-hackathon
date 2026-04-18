import express from "express";
import verifyAuthentication from "../middlewares/verifyAuth.js";
import { getProfile, updateProfile } from "../controller/user.controller.js";

const router = express.Router();

router.use(verifyAuthentication);
router.route("/profile").get(getProfile).patch(updateProfile);

export default router;
