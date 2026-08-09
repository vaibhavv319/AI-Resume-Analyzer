import express from "express";
import upload from "../middleware/upload.js";
import {
  analyzeResume,
  getHistory,
  getResumeById,
  deleteResume,
} from "../controllers/resumeController.js";

const router = express.Router();

router.post("/analyze", upload.single("resume"), analyzeResume);
router.get("/history", getHistory);
router.get("/:id", getResumeById);
router.delete("/:id", deleteResume);

export default router;
