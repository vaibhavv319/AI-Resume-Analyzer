import Resume from "../models/Resume.js";
import { extractTextFromResume } from "../utils/parseResume.js";
import { analyzeResumeWithGroq } from "../services/groqService.js";

export const analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No resume file uploaded" });
    }

    const { targetRole, jobDescription } = req.body;

    // 1. Extract raw text from the PDF/DOCX buffer
    const extractedText = await extractTextFromResume(
      req.file.buffer,
      req.file.mimetype
    );

    if (!extractedText || extractedText.length < 50) {
      return res.status(422).json({
        message:
          "Could not extract enough text from this file. Try a text-based PDF (not a scanned image).",
      });
    }

    // 2. Send to Groq for structured analysis
    const analysis = await analyzeResumeWithGroq(
      extractedText,
      targetRole,
      jobDescription
    );

    // 3. Persist for history / dashboard
    const saved = await Resume.create({
      fileName: req.file.originalname,
      targetRole: targetRole || "Software Engineer (Fresher)",
      jobDescription: jobDescription || "",
      extractedText,
      ...analysis,
    });

    return res.status(201).json(saved);
  } catch (err) {
    console.error("analyzeResume error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

export const getHistory = async (req, res) => {
  try {
    const resumes = await Resume.find()
      .select("-extractedText")
      .sort({ createdAt: -1 })
      .limit(20);
    return res.json(resumes);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ message: "Not found" });
    return res.json(resume);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

export const deleteResume = async (req, res) => {
  try {
    await Resume.findByIdAndDelete(req.params.id);
    return res.json({ message: "Deleted" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
