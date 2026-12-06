import React from 'react';

const formatDate = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);
};

const formatSkills = (skills) => {
  if (!skills || skills.length === 0) return 'None';
  return skills.slice(0, 3).join(', ');
};

const HistoryTable = ({ items, loading, error }) => {
  return (
    <div className="panel">
      <div className="panel-header">
        <h3>Analysis History</h3>
        <p>Recent resume-to-job comparisons.</p>
      </div>

      {loading && <div className="panel-state">Loading history...</div>}
      {!loading && error && <div className="panel-state error">{error}</div>}
      {!loading && !error && (!items || items.length === 0) && (
        <div className="panel-state">No analyses yet. Run an analysis to populate this table.</div>
      )}

      {!loading && !error && items && items.length > 0 && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Matched Skills</th>
                <th>Missing Skills</th>
                <th className="num">Match</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="tabular-nums" style={{ whiteSpace: 'nowrap', color: 'var(--ink-secondary)' }}>
                    {formatDate(item.timestamp)}
                  </td>
                  <td>{formatSkills(item.matched_skills)}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{formatSkills(item.missing_skills)}</td>
                  <td className="num mono" style={{ fontWeight: 500 }}>
                    {Math.round((item.similarity_score || 0) * 100)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default HistoryTable;
