export function PrintHeader() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="print-header">
      <div>
        <div className="print-title">ValueMap Prism</div>
        <div className="print-subtitle">Banking Intelligence Platform</div>
      </div>
      <div className="print-meta">
        <div className="print-confidential">Confidential</div>
        <div className="print-date">Generated: {dateStr}</div>
      </div>
    </div>
  );
}
