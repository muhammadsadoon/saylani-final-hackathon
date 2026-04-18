import express from "express";
import verifyAuthentication from "../middlewares/verifyAuth.js";
import {
  createRequest,
  getRequestById,
  getRequests,
  joinAsHelper,
  markAsSolved,
  updateRequest,
} from "../controller/request.controller.js";

const router = express.Router();

router.route("/").get(getRequests).post(verifyAuthentication, createRequest);
router.route("/:id").get(getRequestById).patch(verifyAuthentication, updateRequest);
router.route("/:id/join").post(verifyAuthentication, joinAsHelper);
router.route("/:id/solve").patch(verifyAuthentication, markAsSolved);

export default router;
