import express from "express";
import { signup, adminSignup, login, getMe } from "../controller/auth.controller.js";
import verifyAuthentication from "../middlewares/verifyAuth.js";

const router = express.Router();

router.route("/signup").post(signup);
router.route("/admin/signup").post(adminSignup);
router.route("/login").post(login);
router.route("/me").get(verifyAuthentication, getMe);

export default router;
