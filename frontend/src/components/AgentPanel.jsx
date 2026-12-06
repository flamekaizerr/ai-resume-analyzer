import React, { useEffect, useState } from 'react';
import { RefreshCw, AlertCircle, CheckCircle2, Copy, Check } from 'lucide-react';
import { analyzeWithAgent } from '../api';

const AGENT_STAGES = [
  '1/4 Parsing job requirements...',
  '2/4 Extracting resume skills...',
  '3/4 Evaluating skill gaps...',
  '4/4 Drafting bullet rewrites...'
];

const AgentPanel = ({ resumeText, resumeFile, jdText, defaultGaps = [] }) => {
  const [loading, setLoading] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [error, setError] = useState(null);
  const [isKeyMissing, setIsKeyMissing] = useState(false);
  const [agentData, setAgentData] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  useEffect(() => {
    if (!loading) {
      setStageIndex(0);
      return;
    }
    const t1 = setTimeout(() => setStageIndex(1), 1400);
    const t2 = setTimeout(() => setStageIndex(2), 3000);
    const t3 = setTimeout(() => setStageIndex(3), 5000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [loading]);

  const runAgent = async () => {
    if ((!resumeText || !resumeText.trim()) && !resumeFile) {
      setError('Upload a resume file or paste resume text to run agent analysis.');
      return;
    }
    if (!jdText || !jdText.trim()) {
      setError('Job description text is required for agent analysis.');
      return;
    }

    setLoading(true);
    setError(null);
    setIsKeyMissing(false);

    let sentFile = false;
    try {
      let payload;
      const fileName = resumeFile?.name?.toLowerCase() || '';
      if (resumeText && resumeText.trim()) {
        payload = { resume_text: resumeText.trim(), jd_text: jdText.trim() };
      } else if (fileName.endsWith('.txt') || fileName.endsWith('.md')) {
        const text = await resumeFile.text();
        payload = { resume_text: text.trim(), jd_text: jdText.trim() };
      } else {
        payload = new FormData();
        sentFile = true;
        payload.append('resume_file', resumeFile);
        payload.append('jd_text', jdText.trim());
      }
      const data = await analyzeWithAgent(payload);
      setAgentData(data);
    } catch (err) {
      console.error('Agent error:', err);
      const status = err?.response?.status;
      const detail = err?.response?.data?.detail || err?.message || 'Agent analysis failed';

      if (status === 503 && detail.toLowerCase().includes('google_api_key')) {
        setIsKeyMissing(true);
        setError(
          'Agent analysis requires GOOGLE_API_KEY in the backend environment (.env) to run suggestions.'
        );
      } else if (sentFile && (status === 422 || status >= 500)) {
        setError(
          'This backend does not support uploaded PDF or DOCX files for agent analysis yet. Paste the resume text instead.'
        );
      } else if (status === 429) {
        setError('Rate limit reached on the model provider. Wait a minute and retry.');
      } else if (status === 504) {
        setError('Agent analysis timed out. Try a shorter resume or job description excerpt.');
      } else {
        setError(typeof detail === 'string' ? detail : 'Agent analysis failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const suggestions = agentData?.suggestions?.suggestions || [];
  const generalTips = agentData?.suggestions?.general_tips || [];
  const agentGaps = agentData?.gaps?.missing_skills || defaultGaps;
  const nodeErrors = agentData?.node_errors;

  return (
    <div className="panel" style={{ marginTop: '20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px'
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '4px' }}>Agent Suggestions</h3>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.875rem', maxWidth: '65ch' }}>
            Parses job requirements, extracts resume skills, scores gaps, and drafts tailored bullet rewrites.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={runAgent}
          disabled={loading}
        >
          {loading ? (
            <>
              <RefreshCw size={15} />
              <span>{AGENT_STAGES[stageIndex]}</span>
            </>
          ) : (
            <span>{agentData ? 'Re-run agent analysis' : 'Run agent analysis'}</span>
          )}
        </button>
      </div>

      {isKeyMissing && (
        <div className="notice-banner warn">
          <AlertCircle size={17} style={{ color: 'var(--status-warn)', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontWeight: 600, color: 'var(--status-warn)', marginBottom: '4px' }}>
              GOOGLE_API_KEY not configured
            </div>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.85rem' }}>
              Create an API key in Google AI Studio at{' '}
              <a
                href="https://aistudio.google.com/"
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--ink-primary)', textDecoration: 'underline' }}
              >
                aistudio.google.com
              </a>{' '}
              and set <code className="mono">GOOGLE_API_KEY</code> in your backend environment.
            </p>
          </div>
        </div>
      )}

      {error && !isKeyMissing && (
        <div className="notice-banner error" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {nodeErrors && Object.keys(nodeErrors).length > 0 && (
        <div className="notice-banner warn">
          <span>
            Some steps used fallback logic ({Object.keys(nodeErrors).join(', ')}).
          </span>
        </div>
      )}

      {!agentData && !loading && !error && (
        <div className="section-divider">
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.875rem', maxWidth: '65ch' }}>
            Run agent analysis above to extract structured requirements, inspect missing skills, and generate rewrite bullets.
          </p>
        </div>
      )}

      {agentData && (
        <div>
          <div className="section-divider">
            <div className="section-label tabular-nums">
              Targeted Skill Gaps ({agentGaps.length})
            </div>
            {agentGaps.length > 0 ? (
              <div className="tag-list">
                {agentGaps.map((skill, i) => (
                  <span key={i} className="tag fail">{skill}</span>
                ))}
              </div>
            ) : (
              <span className="tag pass">No critical skill gaps detected</span>
            )}
          </div>

          <div className="section-divider">
            <div className="section-label tabular-nums">
              Recommended Bullet Rewrites ({suggestions.length})
            </div>

            {suggestions.length > 0 ? (
              <div>
                {suggestions.map((item, idx) => (
                  <div key={idx} className="rewrite-item">
                    <div className="rewrite-header">
                      <span className="tag warn">Gap: {item.skill_gap}</span>
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => handleCopy(item.suggested_bullet, idx)}
                      >
                        {copiedIndex === idx ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedIndex === idx ? 'Copied' : 'Copy bullet'}</span>
                      </button>
                    </div>

                    <div className="rewrite-bullet">{item.suggested_bullet}</div>

                    {item.reasoning && (
                      <div className="rewrite-reasoning">
                        <strong>Reason:</strong> {item.reasoning}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-empty">
                No specific bullet rewrites needed. Your resume aligns with the key technical requirements.
              </p>
            )}
          </div>

          {generalTips.length > 0 && (
            <div className="section-divider">
              <div className="section-label">Strategic Advice</div>
              <ul className="line-list">
                {generalTips.map((tip, i) => (
                  <li key={i} className="line-list-item">{tip}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="workflow-footer">
            <CheckCircle2 size={14} style={{ color: 'var(--status-pass)', flexShrink: 0 }} />
            <span>
              Pipeline completed: parse_jd -&gt; extract_resume_skills -&gt; analyze_gaps -&gt; suggest_rewrites
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentPanel;
