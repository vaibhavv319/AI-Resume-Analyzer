import ScoreGauge from "./ScoreGauge.jsx";

const SECTION_LABELS = {
  formatting: "Formatting",
  skills: "Skills Section",
  experienceProjects: "Experience / Projects",
  impactMetrics: "Impact Metrics",
  keywordMatch: "Keyword Match",
};

export default function ResultDisplay({ result }) {
  if (!result) return null;

  const {
    atsScore,
    summary,
    strengths,
    weaknesses,
    missingKeywords,
    suggestions,
    sectionScores,
  } = result;

  return (
    <div className="result-card">
      <div className="result-header">
        <ScoreGauge score={atsScore} />
        <p className="summary">{summary}</p>
      </div>

      <div className="section-scores">
        {Object.entries(sectionScores || {}).map(([key, value]) => (
          <div className="section-score-bar" key={key}>
            <span>{SECTION_LABELS[key] || key}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${(value / 10) * 100}%` }} />
            </div>
            <span>{value}/10</span>
          </div>
        ))}
      </div>

      <div className="result-grid">
        <ListBlock title="Strengths" items={strengths} tone="good" />
        <ListBlock title="Weaknesses" items={weaknesses} tone="bad" />
        <ListBlock title="Missing Keywords" items={missingKeywords} tone="warn" />
        <ListBlock title="Suggestions" items={suggestions} tone="info" />
      </div>
    </div>
  );
}

function ListBlock({ title, items, tone }) {
  if (!items || items.length === 0) return null;
  return (
    <div className={`list-block tone-${tone}`}>
      <h3>{title}</h3>
      <ul>
        {items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
