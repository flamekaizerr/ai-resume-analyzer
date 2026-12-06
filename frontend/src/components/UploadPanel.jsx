import React, { useEffect, useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { analyzeResume } from '../api';

const LOADING_STAGES = [
  '1/3 Uploading resume and job description...',
  '2/3 Extracting skills and experience...',
  '3/3 Computing section scores...'
];

const UploadPanel = ({ onAnalysisComplete, onRunAgent, initialJd = '', initialResume = '' }) => {
  const [jdText, setJdText] = useState(initialJd);
  const [resumeText, setResumeText] = useState(initialResume);
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!loading) {
      setStageIndex(0);
      return;
    }
    const t1 = setTimeout(() => setStageIndex(1), 900);
    const t2 = setTimeout(() => setStageIndex(2), 2200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!jdText || !jdText.trim()) {
      setError('Paste a job description before running analysis.');
      return;
    }
    if (!file && (!resumeText || !resumeText.trim())) {
      setError('Upload a resume file or paste resume text.');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('jd_text', jdText);
    if (file) {
      formData.append('resume_file', file);
    }
    if (resumeText) {
      formData.append('resume_text', resumeText);
    }

    try {
      const data = await analyzeResume(formData);
      onAnalysisComplete({
        ...data,
        rawResumeText: data.resume_text || resumeText,
        rawResumeFile: file,
        rawJdText: jdText
      });
    } catch (err) {
      console.error(err);
      const message =
        err?.response?.data?.detail ||
        err?.message ||
        'Analysis failed. Check your inputs and try again.';
      setError(typeof message === 'string' ? message : 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAgentClick = () => {
    if (!jdText || !jdText.trim()) {
      setError('Paste a job description before running agent analysis.');
      return;
    }
    if ((!resumeText || !resumeText.trim()) && !file) {
      setError('Upload a resume file or paste resume text to run agent analysis.');
      return;
    }
    setError(null);
    if (onRunAgent) {
      onRunAgent({ jdText, resumeText, resumeFile: file });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) {
      setFile(dropped);
      setError(null);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>New Analysis</h2>
        <p>Upload a resume or paste its text alongside the target job description.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="split-form-grid">
          <div className="form-col">
            <div className="form-group">
              <label htmlFor="resume-file-input">
                Resume File <span className="label-hint">(.pdf, .docx, .txt, .md)</span>
              </label>
              <div
                className={`dropzone ${dragActive ? 'drag-active' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <input
                  id="resume-file-input"
                  type="file"
                  accept=".pdf,.txt,.md,.docx"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] || null);
                    setError(null);
                  }}
                />
                <div className="dropzone-content">
                  <Upload size={16} />
                  {file ? (
                    <span className="dropzone-filename">{file.name}</span>
                  ) : (
                    <span>Drop a file here or click to browse</span>
                  )}
                </div>
                {file && (
                  <button
                    type="button"
                    className="dropzone-clear"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setFile(null);
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="resume-text-input">
                Or Paste Resume Text <span className="label-hint">(optional if file uploaded)</span>
              </label>
              <textarea
                id="resume-text-input"
                placeholder="Paste resume text here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              />
            </div>
          </div>

          <div className="form-col">
            <div className="form-group" style={{ height: '100%' }}>
              <label htmlFor="jd-text-input">Job Description</label>
              <textarea
                id="jd-text-input"
                placeholder="Paste the target job description here..."
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                style={{ minHeight: '266px', height: '100%' }}
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="notice-banner error" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <div className="btn-row">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? LOADING_STAGES[stageIndex] : 'Analyze resume'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleAgentClick}
            disabled={loading}
          >
            Run agent analysis
          </button>
        </div>
      </form>
    </div>
  );
};

export default UploadPanel;
