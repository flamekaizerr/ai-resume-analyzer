import React from 'react';

const FeedbackPanel = ({ feedback }) => {
  const items = feedback || [];

  return (
    <div className="panel">
      <h3 className="panel-title">Improvement Suggestions</h3>
      {items.length > 0 ? (
        <ul className="line-list">
          {items.map((item, i) => (
            <li key={i} className="line-list-item">{item}</li>
          ))}
        </ul>
      ) : (
        <p className="muted-empty">No suggestions generated yet.</p>
      )}
    </div>
  );
};

export default FeedbackPanel;
