import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { getHistory, getStats } from './api';

const UploadPanel = lazy(() => import('./components/UploadPanel'));
const ScoreGauge = lazy(() => import('./components/ScoreGauge'));
const SkillBadges = lazy(() => import('./components/SkillBadges'));
const RadarChart = lazy(() => import('./components/RadarChart'));
const FeedbackPanel = lazy(() => import('./components/FeedbackPanel'));
const HistoryTable = lazy(() => import('./components/HistoryTable'));
const StatsPanel = lazy(() => import('./components/StatsPanel'));
const AgentPanel = lazy(() => import('./components/AgentPanel'));
const AskPanel = lazy(() => import('./components/AskPanel'));

const TabFallback = ({ label }) => (
  <div className="panel panel-state">{label}</div>
);

function App() {
  const [activeTab, setActiveTab] = useState('analyze');
  const [result, setResult] = useState(null);
  const [enteredResumeText, setEnteredResumeText] = useState('');
  const [enteredJdText, setEnteredJdText] = useState('');
  const [enteredResumeFile, setEnteredResumeFile] = useState(null);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState(null);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'light';
  });

  useEffect(() => {
    document.body.classList.remove('theme-dark', 'theme-light');
    document.body.classList.add(`theme-${theme}`);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const refreshInsights = useCallback(async () => {
    setInsightsLoading(true);
    setInsightsError(null);
    try {
      const [historyData, statsData] = await Promise.all([getHistory(), getStats()]);
      setHistory(historyData);
      setStats(statsData);
    } catch (err) {
      console.error(err);
      setInsightsError('Could not load history and stats. Check that the backend is reachable and try again.');
    } finally {
      setInsightsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'tracker') {
      refreshInsights();
    }
  }, [activeTab, refreshInsights]);

  const handleAnalysisComplete = (data) => {
    setResult(data);
    if (data.rawResumeText) setEnteredResumeText(data.rawResumeText);
    if (data.rawJdText) setEnteredJdText(data.rawJdText);
    setEnteredResumeFile(data.rawResumeFile || null);
    setActiveTab('result');
    refreshInsights();
  };

  const handleRunAgentFromUpload = ({ jdText, resumeText, resumeFile }) => {
    setEnteredResumeText(resumeText);
    setEnteredJdText(jdText);
    setEnteredResumeFile(resumeFile);
    if (!result) {
      setResult({
        similarity_score: 0,
        section_scores: {
          technical_skills: 0,
          soft_skills: 0,
          experience_match: 0,
          education: 0,
          keywords: 0,
          overall: 0
        },
        matched_skills: [],
        missing_skills: [],
        transferable_skills: [],
        feedback: []
      });
    }
    setActiveTab('result');
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-top">
          <div className="header-brand">
            <h1>Resume Screener</h1>
            <span className="header-subtitle">Job-fit scoring and skill gap review</span>
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </header>

      <nav className="tabs" aria-label="Primary sections">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'analyze' ? 'active' : ''}`}
          onClick={() => setActiveTab('analyze')}
        >
          New Analysis
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'result' ? 'active' : ''}`}
          onClick={() => setActiveTab('result')}
          disabled={!result}
        >
          Results & Agent
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'tracker' ? 'active' : ''}`}
          onClick={() => setActiveTab('tracker')}
        >
          History & Stats
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'ask' ? 'active' : ''}`}
          onClick={() => setActiveTab('ask')}
        >
          Ask Your Resume
        </button>
      </nav>

      <main>
        {activeTab === 'analyze' && (
          <Suspense fallback={<TabFallback label="Loading analysis form..." />}>
            <UploadPanel
              onAnalysisComplete={handleAnalysisComplete}
              onRunAgent={handleRunAgentFromUpload}
              initialJd={enteredJdText}
              initialResume={enteredResumeText}
            />
          </Suspense>
        )}

        {activeTab === 'result' && result && (
          <Suspense fallback={<TabFallback label="Loading results..." />}>
            <div>
              <div className="results-top-grid">
                <ScoreGauge score={result.similarity_score} />
                <RadarChart scores={result.section_scores} />
              </div>
              <div className="grid-layout">
                <SkillBadges
                  matched={result.matched_skills}
                  missing={result.missing_skills}
                  transferable={result.transferable_skills}
                />
                <FeedbackPanel feedback={result.feedback} />
              </div>

              <AgentPanel
                resumeText={enteredResumeText}
                resumeFile={enteredResumeFile}
                jdText={enteredJdText}
                defaultGaps={result.missing_skills || []}
              />
            </div>
          </Suspense>
        )}

        {activeTab === 'tracker' && (
          <Suspense fallback={<TabFallback label="Loading history and stats..." />}>
            <div className="tracker-layout">
              <StatsPanel stats={stats} loading={insightsLoading} error={insightsError} />
              <HistoryTable items={history} loading={insightsLoading} error={insightsError} />
            </div>
          </Suspense>
        )}

        {activeTab === 'ask' && (
          <Suspense fallback={<TabFallback label="Loading document Q&A..." />}>
            <AskPanel initialResume={enteredResumeText} initialJd={enteredJdText} />
          </Suspense>
        )}
      </main>
    </div>
  );
}

export default App;
