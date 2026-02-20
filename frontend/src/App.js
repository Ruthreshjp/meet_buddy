import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [transcript, setTranscript] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [inputMethod, setInputMethod] = useState('text'); // 'text' or 'file'

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/plain') {
        setError('Please upload a .txt file');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleAnalyze = async () => {
    setError('');
    setResults(null);

    // Validation
    if (inputMethod === 'text' && !transcript.trim()) {
      setError('Please enter a transcript to analyze');
      return;
    }

    if (inputMethod === 'file' && !file) {
      setError('Please upload a file to analyze');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      
      if (inputMethod === 'file') {
        formData.append('file', file);
      } else {
        formData.append('transcript', transcript);
      }

      const response = await axios.post('http://localhost:5000/analyze-transcript', 
        inputMethod === 'file' ? formData : { transcript },
        {
          headers: inputMethod === 'file' 
            ? { 'Content-Type': 'multipart/form-data' }
            : { 'Content-Type': 'application/json' }
        }
      );

      if (response.data.success) {
        setResults(response.data.data);
      } else {
        setError('Failed to analyze transcript');
      }
    } catch (err) {
      console.error('Error:', err);
      setError(err.response?.data?.error || 'An error occurred while analyzing the transcript');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTranscript('');
    setFile(null);
    setResults(null);
    setError('');
  };

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1 className="title">AI Meeting Notes & Action Item Generator</h1>
          <p className="subtitle">Transform your meeting transcripts into structured insights</p>
        </header>

        <div className="input-section">
          <div className="input-method-toggle">
            <button 
              className={`toggle-btn ${inputMethod === 'text' ? 'active' : ''}`}
              onClick={() => setInputMethod('text')}
            >
              Paste Text
            </button>
            <button 
              className={`toggle-btn ${inputMethod === 'file' ? 'active' : ''}`}
              onClick={() => setInputMethod('file')}
            >
              Upload File
            </button>
          </div>

          {inputMethod === 'text' ? (
            <div className="textarea-container">
              <textarea
                className="transcript-input"
                placeholder="Paste your meeting transcript here..."
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                rows={12}
              />
            </div>
          ) : (
            <div className="file-upload-container">
              <label className="file-upload-label">
                <input
                  type="file"
                  accept=".txt"
                  onChange={handleFileChange}
                  className="file-input"
                />
                <div className="file-upload-area">
                  {file ? (
                    <div className="file-selected">
                      <span className="file-icon">📄</span>
                      <span className="file-name">{file.name}</span>
                    </div>
                  ) : (
                    <div className="file-prompt">
                      <span className="upload-icon">📁</span>
                      <span>Click to upload or drag and drop</span>
                      <span className="file-hint">TXT files only</span>
                    </div>
                  )}
                </div>
              </label>
            </div>
          )}

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span> {error}
            </div>
          )}

          <div className="button-group">
            <button 
              className="analyze-btn"
              onClick={handleAnalyze}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span> Analyzing...
                </>
              ) : (
                <>
                  <span className="btn-icon">🤖</span> Analyze Transcript
                </>
              )}
            </button>
            {results && (
              <button className="reset-btn" onClick={handleReset}>
                Reset
              </button>
            )}
          </div>
        </div>

        {results && (
          <div className="results-section">
            <h2 className="results-title">Analysis Results</h2>

            {/* Summary Card */}
            <div className="result-card summary-card">
              <div className="card-header">
                <span className="card-icon">📋</span>
                <h3>Meeting Summary</h3>
              </div>
              <div className="card-content">
                <p>{results.summary}</p>
              </div>
            </div>

            {/* Side by Side Layout for Key Points and Important Notes */}
            <div className="side-by-side-container">
              {/* Key Points Card */}
              <div className="result-card keypoints-card">
                <div className="card-header">
                  <span className="card-icon">💡</span>
                  <h3>Key Discussion Points</h3>
                </div>
                <div className="card-content">
                  {results.keypoints && results.keypoints.length > 0 ? (
                    <div className="table-container">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th style={{width: '60px'}}>#</th>
                            <th>Key Point</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.keypoints.map((point, index) => (
                            <tr key={index}>
                              <td className="text-center">{index + 1}</td>
                              <td>{point}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="no-data">No key points identified</p>
                  )}
                </div>
              </div>

              {/* Important Notes Card */}
              {results.importantNotes && results.importantNotes.length > 0 && (
                <div className="result-card notes-card">
                  <div className="card-header">
                    <span className="card-icon">⚠️</span>
                    <h3>Important Notes</h3>
                  </div>
                  <div className="card-content">
                    <div className="table-container">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th style={{width: '60px'}}>#</th>
                            <th>Note</th>
                          </tr>
                        </thead>
                        <tbody>
                          {results.importantNotes.map((note, index) => (
                            <tr key={index}>
                              <td className="text-center">{index + 1}</td>
                              <td>{note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Action Items Card */}
            {results.actionItems && results.actionItems.length > 0 && (
              <div className="result-card action-items-card">
                <div className="card-header">
                  <span className="card-icon">✅</span>
                  <h3>Action Items</h3>
                </div>
                <div className="card-content">
                  <div className="table-container">
                    <table className="data-table action-table">
                      <thead>
                        <tr>
                          <th style={{width: '50px'}}>#</th>
                          <th style={{width: '120px'}}>Priority</th>
                          <th>Task</th>
                          <th style={{width: '180px'}}>Owner</th>
                          <th style={{width: '150px'}}>Deadline</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.actionItems.map((item, index) => (
                          <tr key={index}>
                            <td className="text-center">{index + 1}</td>
                            <td>
                              <span className={`priority-badge priority-${item.priority?.toLowerCase() || 'medium'}`}>
                                {item.priority || 'Medium'}
                              </span>
                            </td>
                            <td className="task-cell">{item.task}</td>
                            <td>
                              <span className="owner-cell">
                                <span className="icon">👤</span> {item.owner || 'Unassigned'}
                              </span>
                            </td>
                            <td>
                              <span className="deadline-cell">
                                <span className="icon">📅</span> {item.deadline || 'No deadline'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
