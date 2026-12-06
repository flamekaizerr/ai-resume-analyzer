import React from 'react';

const ScoreGauge = ({ score }) => {
  const normalized = Math.max(0, Math.min(1, score || 0));
  const percentage = Math.round(normalized * 100);

  let tone = 'fail';
  let bandLabel = 'Needs work';
  let caption = 'Low overlap with the job description. Focus on missing core skills and keywords.';

  if (percentage >= 75) {
    tone = 'pass';
    bandLabel = 'Strong match';
    caption = 'High alignment with role requirements across skills and experience.';
  } else if (percentage >= 50) {
    tone = 'warn';
    bandLabel = 'Moderate match';
    caption = 'Reasonable baseline fit, with specific skill or keyword gaps to address.';
  }

  return (
    <div className="panel score-hero">
      <div>
        <div className="section-label">Overall Match</div>
        <div className="score-readout">
          <span className="score-value tabular-nums">{percentage}%</span>
          <span className={`status-badge ${tone}`}>{bandLabel}</span>
        </div>
      </div>

      <div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall match score"
        >
          <div className={`progress-fill ${tone}`} style={{ width: `${percentage}%` }} />
        </div>
        <p className="score-caption" style={{ marginTop: '12px' }}>
          {caption}
        </p>
      </div>
    </div>
  );
};

export default ScoreGauge;
