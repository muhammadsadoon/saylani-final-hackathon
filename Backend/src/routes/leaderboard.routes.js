import express from "express";
import { getLeaderboard } from "../controller/leaderboard.controller.js";

const router = express.Router();

router.route("/").get(getLeaderboard);

export default router;
