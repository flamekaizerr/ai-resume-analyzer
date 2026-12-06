import React from 'react';

const RadarChart = ({ scores }) => {
  if (!scores) return null;

  const dimensions = [
    { key: 'technical_skills', label: 'Technical Skills', value: scores.technical_skills },
    { key: 'soft_skills', label: 'Soft Skills', value: scores.soft_skills },
    { key: 'experience_match', label: 'Experience', value: scores.experience_match },
    { key: 'education', label: 'Education', value: scores.education },
    { key: 'keywords', label: 'Keywords', value: scores.keywords },
    { key: 'overall', label: 'Overall', value: scores.overall },
  ];

  const getTone = (pct) => {
    if (pct >= 75) return 'pass';
    if (pct >= 50) return 'warn';
    return 'fail';
  };

  return (
    <div className="panel">
      <div className="section-label">Section Breakdown</div>
      <div className="breakdown-list">
        {dimensions.map((item) => {
          const pct = Math.max(0, Math.min(100, Math.round((item.value || 0) * 100)));
          const tone = getTone(pct);

          return (
            <div key={item.key} className="breakdown-row">
              <span className="breakdown-label">{item.label}</span>
              <div
                className="progress-track"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={item.label}
              >
                <div className={`progress-fill ${tone}`} style={{ width: `${pct}%` }} />
              </div>
              <span className="breakdown-pct tabular-nums">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RadarChart;
