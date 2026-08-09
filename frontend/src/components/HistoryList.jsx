export default function HistoryList({ history, onSelect }) {
  if (!history || history.length === 0) {
    return <p className="muted">No analyses yet.</p>;
  }

  return (
    <ul className="history-list">
      {history.map((item) => (
        <li key={item._id} onClick={() => onSelect(item._id)}>
          <span className="history-name">{item.fileName}</span>
          <span className="history-score">{item.atsScore}</span>
        </li>
      ))}
    </ul>
  );
}
