import React from 'react';

const SkillBadges = ({ matched, missing, transferable }) => {
  const matchedList = matched || [];
  const missingList = missing || [];
  const transferableList = transferable || [];

  return (
    <div className="panel">
      <h3 className="panel-title">Skills Analysis</h3>

      <div>
        <div className="section-label tabular-nums">
          Matched Skills ({matchedList.length})
        </div>
        {matchedList.length > 0 ? (
          <div className="tag-list">
            {matchedList.map((skill, i) => (
              <span key={i} className="tag pass">{skill}</span>
            ))}
          </div>
        ) : (
          <p className="muted-empty">None identified.</p>
        )}
      </div>

      <div className="section-divider">
        <div className="section-label tabular-nums">
          Missing Skills ({missingList.length})
        </div>
        {missingList.length > 0 ? (
          <div className="tag-list">
            {missingList.map((skill, i) => (
              <span key={i} className="tag fail">{skill}</span>
            ))}
          </div>
        ) : (
          <p className="muted-empty">No missing skills identified.</p>
        )}
      </div>

      {transferableList.length > 0 && (
        <div className="section-divider">
          <div className="section-label tabular-nums">
            Transferable Skills ({transferableList.length})
          </div>
          <div className="tag-list">
            {transferableList.map((skill, i) => (
              <span key={i} className="tag warn">{skill}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillBadges;
