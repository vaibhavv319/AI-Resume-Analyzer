import { useState } from "react";

export default function UploadForm({ onSubmit, loading }) {
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState("Software Engineer (Fresher)");
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(selected.type)) {
      setError("Only PDF or DOCX files are supported.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("File must be under 5MB.");
      return;
    }
    setError("");
    setFile(selected);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a resume file first.");
      return;
    }
    onSubmit({ file, targetRole, jobDescription });
  };

  return (
    <form className="upload-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>Resume file (PDF or DOCX)</span>
        <input type="file" accept=".pdf,.docx" onChange={handleFileChange} />
      </label>

      <label className="field">
        <span>Target role</span>
        <input
          type="text"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="e.g. Frontend Developer (Fresher)"
        />
      </label>

      <label className="field">
        <span>Job description (optional)</span>
        <textarea
          rows={5}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste a job description to check keyword match..."
        />
      </label>

      {error && <p className="error-text">{error}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Analyzing..." : "Analyze Resume"}
      </button>
    </form>
  );
}
