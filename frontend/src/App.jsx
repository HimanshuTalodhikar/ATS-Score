import { useState } from 'react'
import { analyzeResume, generateRoadmap } from './api'
import Roadmap from './Roadmap'
import './App.css'

function App() {
  const [resumeFile, setResumeFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const [error, setError] = useState(null)

  // Roadmap state
  const [interests, setInterests] = useState('')
  const [roadmapResult, setRoadmapResult] = useState(null)
  const [loadingRoadmap, setLoadingRoadmap] = useState(false)
  const [showRoadmapInput, setShowRoadmapInput] = useState(false)

  const handleAnalyze = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const data = await analyzeResume(resumeFile, jobDescription)
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateRoadmap = async () => {
    setLoadingRoadmap(true)
    setError(null)
    setRoadmapResult(null)

    try {
      const data = await generateRoadmap(resumeFile, interests)
      setRoadmapResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingRoadmap(false)
    }
  }

  return (
    <div className="app-container">
      <h1>Resume ATS Scorer</h1>

      <div className="input-section">
        <div className="input-group">
          <label htmlFor="job-description">Job Description</label>
          <textarea
            id="job-description"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the Job Description here..."
            rows="10"
          />
        </div>

        <div className="input-group">
          <label htmlFor="resume-file">Resume (PDF/Image)</label>
          <div className="file-input-wrapper">
            <input
              id="resume-file"
              type="file"
              accept=".pdf,image/*"
              onChange={(e) => setResumeFile(e.target.files[0])}
            />
          </div>
        </div>
      </div>


      <div className="button-group">
        <button
          onClick={handleAnalyze}
          disabled={loading || !resumeFile || !jobDescription}
          className="analyze-button"
        >
          {loading ? 'Analyzing...' : 'Analyze Resume'}
        </button>

        <button
          onClick={() => setShowRoadmapInput(!showRoadmapInput)}
          disabled={!resumeFile}
          className="roadmap-toggle-button"
          style={{ marginLeft: '1rem', backgroundColor: '#3498db' }}
        >
          {showRoadmapInput ? 'Hide Roadmap' : 'Get Career Roadmap'}
        </button>
      </div>

      {showRoadmapInput && (
        <div className="roadmap-input-section" style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#f0f8ff', borderRadius: '8px' }}>
          <h3>Generate Career Roadmap</h3>
          <div className="input-group">
            <label htmlFor="interests">Your Interests / Target Role</label>
            <input
              id="interests"
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="E.g. AI Engineer, Full Stack Developer, Data Scientist"
              style={{ width: '100%', padding: '0.5rem', marginBottom: '1rem' }}
            />
            <button
              onClick={handleGenerateRoadmap}
              disabled={loadingRoadmap || !interests || !resumeFile}
              className="generate-roadmap-button"
              style={{ backgroundColor: '#2ecc71', color: 'white', padding: '0.5rem 1rem', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              {loadingRoadmap ? 'Generating...' : 'Generate Roadmap'}
            </button>
          </div>
        </div>
      )}

      {roadmapResult && <Roadmap data={roadmapResult} />}

      {error && <div className="error-message">{error}</div>}

      {result && (
        <div className="results-section">
          <h2>Analysis Results</h2>
          <div className="score-card">
            <span className="score-label">ATS Score</span>
            <span className={`score-value ${result.score >= 80 ? 'high' : result.score >= 50 ? 'medium' : 'low'}`}>
              {result.score}/100
            </span>
          </div>

          <div className="justification-section">
            <h3>Feedback</h3>
            <p>{result.justification}</p>
          </div>

          <div className="suggestions-section">
            <h3>Improvement Suggestions</h3>
            <ul>
              {result.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
