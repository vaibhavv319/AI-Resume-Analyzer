import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
    },
    targetRole: {
      type: String,
      default: "Software Engineer (Fresher)",
    },
    jobDescription: {
      type: String,
      default: "",
    },
    extractedText: {
      type: String,
      required: true,
    },
    atsScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    summary: String,
    strengths: [String],
    weaknesses: [String],
    missingKeywords: [String],
    suggestions: [String],
    sectionScores: {
      formatting: { type: Number, min: 0, max: 10 },
      skills: { type: Number, min: 0, max: 10 },
      experienceProjects: { type: Number, min: 0, max: 10 },
      impactMetrics: { type: Number, min: 0, max: 10 },
      keywordMatch: { type: Number, min: 0, max: 10 },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Resume", resumeSchema);
