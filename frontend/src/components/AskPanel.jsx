import React, { useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { askResume } from '../api';

const ACCEPTED = '.txt,.md,.pdf,.docx';

const AskPanel = ({ initialResume = '', initialJd = '' }) => {
  const [resumeText, setResumeText] = useState(initialResume);
  const [jdText, setJdText] = useState(initialJd);
  const [files, setFiles] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) {
      setError('Enter a question before searching.');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('question', question.trim());
    if (resumeText.trim()) formData.append('resume_text', resumeText);
    if (jdText.trim()) formData.append('jd_text', jdText);
    files.forEach((f) => formData.append('files', f));

    try {
      const data = await askResume(formData);
      setResult(data);
    } catch (err) {
      console.error(err);
      if (err?.response?.status === 404) {
        setError(
          'Ask Your Resume is not available on this backend yet (/rag/ask returned 404). Deploy the updated backend or restart your local server.'
        );
        return;
      }
      if (!err?.response) {
        setError('Could not reach the backend. Check that the server is running and try again.');
        return;
      }
      const message = err?.response?.data?.detail || err?.message || 'Request failed. Please try again.';
      setError(typeof message === 'string' ? message : 'Request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isExtractive = result?.mode === 'extractive';

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Ask Your Resume</h2>
        <p>
          Provide your resume and job descriptions, then ask a question. Answers reference the matching source file and chunk.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="split-form-grid">
          <div className="form-group">
            <label htmlFor="ask-resume-input">Resume Text</label>
            <textarea
              id="ask-resume-input"
              placeholder="Paste your resume here..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="ask-jd-input">Job Description Text</label>
            <textarea
              id="ask-jd-input"
              placeholder="Paste one or more job descriptions here..."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label htmlFor="ask-files-input">
            Upload Documents <span className="label-hint">(.txt, .md, .pdf, .docx, up to 5)</span>
          </label>
          <div className="dropzone">
            <input
              id="ask-files-input"
              type="file"
              accept={ACCEPTED}
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
            />
            <div className="dropzone-content">
              <Upload size={16} />
              {files.length > 0 ? (
                <span className="dropzone-filename">
                  {files.map((f) => f.name).join(', ')}
                </span>
              ) : (
                <span>Select up to 5 files to index</span>
              )}
            </div>
            {files.length > 0 && (
              <button
                type="button"
                className="dropzone-clear"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setFiles([]);
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label htmlFor="ask-question-input">Question</label>
          <input
            id="ask-question-input"
            type="text"
            placeholder="e.g. Which of my projects match this job description's requirements?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </div>

        {error && (
          <div className="notice-banner error" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Searching documents...' : 'Ask question'}
        </button>
      </form>

      {result && (
        <div style={{ marginTop: '24px' }}>
          {result.index === 'sample' && (
            <div className="notice-banner info">
              <span>No documents were provided, so this searched the built-in sample resume and job descriptions.</span>
            </div>
          )}

          {result.warning && (
            <div className="notice-banner warn">
              <AlertCircle size={16} style={{ color: 'var(--status-warn)', flexShrink: 0, marginTop: '2px' }} />
              <span>{result.warning}</span>
            </div>
          )}

          {isExtractive ? (
            <div className="notice-banner warn">
              <AlertCircle size={16} style={{ color: 'var(--status-warn)', flexShrink: 0, marginTop: '2px' }} />
              <span>
                OPENROUTER_API_KEY is not set on the server, so no synthesized answer is shown. Below are the closest matching passages from your documents.
              </span>
            </div>
          ) : (
            <div className="ask-answer-block">
              <div className="section-label">Answer</div>
              <p className="ask-answer-text">{result.answer}</p>
            </div>
          )}

          <div className="section-divider">
            <div className="section-label tabular-nums">
              {isExtractive ? 'Top Passages' : 'Sources'} ({(result.sources || []).length})
            </div>

            {(result.sources || []).length === 0 ? (
              <p className="muted-empty">No matching passages found.</p>
            ) : (
              <ul className="line-list">
                {(result.sources || []).map((s, i) => (
                  <li key={`${s.source}-${s.chunk_id}-${i}`} className="line-list-item">
                    <div className="ask-source-meta">
                      <span className="tag pass">
                        {s.source} #{s.chunk_id}
                      </span>
                      <span className="mono tabular-nums" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                        score {s.score.toFixed(3)}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>{s.text}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AskPanel;
