import express from "express";
import { analyzeRequest, getAiCenterInsights } from "../controller/ai.controller.js";

const router = express.Router();

router.route("/analyze-request").post(analyzeRequest);
router.route("/insights").get(getAiCenterInsights);

export default router;
