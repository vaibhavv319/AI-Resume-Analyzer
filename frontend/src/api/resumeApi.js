import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_BASE });

export const analyzeResume = async ({ file, targetRole, jobDescription }) => {
  const formData = new FormData();
  formData.append("resume", file);
  formData.append("targetRole", targetRole);
  formData.append("jobDescription", jobDescription);

  const { data } = await api.post("/resume/analyze", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const fetchHistory = async () => {
  const { data } = await api.get("/resume/history");
  return data;
};

export const fetchResumeById = async (id) => {
  const { data } = await api.get(`/resume/${id}`);
  return data;
};

export const deleteResume = async (id) => {
  const { data } = await api.delete(`/resume/${id}`);
  return data;
};
