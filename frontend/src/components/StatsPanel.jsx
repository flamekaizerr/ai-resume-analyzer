import React from 'react';

const StatCell = ({ label, value }) => (
  <div className="stat-cell">
    <span className="stat-label">{label}</span>
    <span className="stat-value tabular-nums">{value}</span>
  </div>
);

const SkillSummary = ({ title, skills, tone }) => (
  <div>
    <div className="section-label">{title}</div>
    {skills.length === 0 ? (
      <p className="muted-empty">None recorded.</p>
    ) : (
      <div className="tag-list">
        {skills.map((item) => (
          <span key={item.skill} className={`tag ${tone} tabular-nums`}>
            {item.skill} ({item.count})
          </span>
        ))}
      </div>
    )}
  </div>
);

const StatsPanel = ({ stats, loading, error }) => {
  return (
    <div className="panel">
      <div className="panel-header">
        <h3>Aggregate Insights</h3>
        <p>Match score averages and recurring skills across analyses.</p>
      </div>

      {loading && <div className="panel-state">Loading stats...</div>}
      {!loading && error && <div className="panel-state error">{error}</div>}

      {!loading && !error && stats && (
        <>
          <div className="stats-strip">
            <StatCell label="Total Analyses" value={stats.total_analyses ?? 0} />
            <StatCell label="Average Match" value={`${Math.round((stats.avg_score || 0) * 100)}%`} />
            <StatCell label="Best Match" value={`${Math.round((stats.best_score || 0) * 100)}%`} />
            <StatCell label="Recent Avg" value={`${Math.round((stats.recent_avg || 0) * 100)}%`} />
          </div>

          <div className="stats-lists">
            <SkillSummary
              title="Top Missing Skills"
              skills={stats.top_missing_skills || []}
              tone="fail"
            />
            <SkillSummary
              title="Top Matched Skills"
              skills={stats.top_matched_skills || []}
              tone="pass"
            />
          </div>
        </>
      )}
    </div>
  );
};

export default StatsPanel;
