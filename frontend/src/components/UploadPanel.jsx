import React, { useEffect, useRef, useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { analyzeResume } from '../api';

const LOADING_STAGES = [
  '1/3 Uploading resume and job description...',
  '2/3 Extracting skills and experience...',
  '3/3 Computing section scores...'
];

const SAMPLE_RESUME = `Jordan Patel
Senior Full-Stack Software Engineer | San Francisco, CA

SUMMARY
Full-stack software engineer with 6 years of experience building Python/FastAPI backend services, TypeScript/React web applications, and PostgreSQL data pipelines for high-throughput SaaS products.

EXPERIENCE
Senior Software Engineer — Northstar Billing (2022 - Present)
- Architected FastAPI and PostgreSQL invoice-processing services handling 1.8M daily webhook events at p99 latency under 85ms.
- Built customer self-serve billing and usage analytics dashboards in React and TypeScript, reducing billing support tickets by 34%.
- Implemented Redis caching and asynchronous background job queues, cutting primary database CPU utilization by 42%.
- Led technical design reviews, mentored 4 engineers, and maintained CI/CD pipelines using Docker and GitHub Actions.

Software Engineer — Harbor Logistics (2020 - 2022)
- Developed Python and Node.js REST APIs integrated with AWS (S3, SQS, RDS) to automate multi-carrier shipment tracking.
- Built real-time operational UI views in React and Next.js backed by automated pytest and Playwright suites (89% test coverage).
- Partnered with product managers and designers to deliver multi-tenant RBAC and structured audit logging.

EDUCATION
B.S. in Computer Science — University of California, Davis

SKILLS
Python, FastAPI, TypeScript, JavaScript, React, Next.js, Node.js, PostgreSQL, SQL, Redis, Docker, AWS, GitHub Actions, REST APIs, pytest, CI/CD, Linux`;

const SAMPLE_JD = `Backend / Full-Stack Software Engineer

About the Role
We are looking for a Backend / Full-Stack Software Engineer to design reliable APIs, data workflows, and responsive web interfaces for our core platform.

Responsibilities
- Build and maintain backend services in Python (FastAPI) and frontend features in TypeScript and React.
- Design and optimize PostgreSQL schemas, queries, and Redis caching layers for low-latency performance.
- Write comprehensive automated unit and integration tests using pytest and modern frontend testing tools.
- Own services end-to-end from design through CI/CD deployment, observability, and incident response.
- Collaborate with product, design, and engineering teammates and mentor junior developers.

Requirements
- 4+ years of production software engineering experience with Python (FastAPI or Django) and TypeScript/React.
- Strong proficiency with PostgreSQL, relational data modeling, and SQL query optimization.
- Hands-on experience with Docker, GitHub Actions CI/CD, and cloud infrastructure (AWS).
- Solid understanding of REST API design, asynchronous task processing, and automated testing.
- Bachelor's degree in Computer Science or equivalent practical experience.

Nice to Have
- Experience with Kubernetes, Terraform, or Apache Kafka.`;

const UploadPanel = ({ onAnalysisComplete, onRunAgent, initialJd = '', initialResume = '' }) => {
  const [jdText, setJdText] = useState(initialJd);
  const [resumeText, setResumeText] = useState(initialResume);
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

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

  const handleLoadExample = () => {
    setResumeText(SAMPLE_RESUME);
    setJdText(SAMPLE_JD);
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setError(null);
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
      <div className="panel-header panel-header-row">
        <div>
          <h2>New Analysis</h2>
          <p>Upload a resume or paste its text alongside the target job description.</p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={handleLoadExample}
          disabled={loading}
        >
          Load example
        </button>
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
                  ref={fileInputRef}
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
                      if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                      }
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
