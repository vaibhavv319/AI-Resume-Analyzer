import { useEffect, useState } from "react";
import UploadForm from "./components/UploadForm.jsx";
import ResultDisplay from "./components/ResultDisplay.jsx";
import HistoryList from "./components/HistoryList.jsx";
import { analyzeResume, fetchHistory, fetchResumeById } from "./api/resumeApi.js";

export default function App() {
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    try {
      const data = await fetchHistory();
      setHistory(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleAnalyze = async (formValues) => {
    setLoading(true);
    setError("");
    try {
      const data = await analyzeResume(formValues);
      setResult(data);
      loadHistory();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistory = async (id) => {
    try {
      const data = await fetchResumeById(id);
      setResult(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>AI Resume Analyzer</h1>
        <p className="tagline">Fresher-focused ATS scoring, powered by Groq LLM</p>
      </header>

      <main>
        <section className="left-panel">
          <UploadForm onSubmit={handleAnalyze} loading={loading} />
          {error && <p className="error-text">{error}</p>}

          <div className="history-section">
            <h2>Recent Analyses</h2>
            <HistoryList history={history} onSelect={handleSelectHistory} />
          </div>
        </section>

        <section className="right-panel">
          {loading && <p className="muted">Analyzing your resume...</p>}
          {!loading && result && <ResultDisplay result={result} />}
          {!loading && !result && (
            <p className="muted">Upload a resume to see your ATS analysis.</p>
          )}
        </section>
      </main>
    </div>
  );
}
