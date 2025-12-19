import React, { useState } from 'react';
import './PastPolls.css';

function PastPolls({ pastPolls, onClose }) {
  const [selectedPoll, setSelectedPoll] = useState(null);

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (startTime, endTime) => {
    const duration = Math.floor((endTime - startTime) / 1000);
    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    return `${minutes}m ${seconds}s`;
  };

  if (selectedPoll) {
    const maxVotes = Math.max(...Object.values(selectedPoll.results), 0);
    
    return (
      <div className="past-polls-detail">
        <div className="past-polls-header">
          <button className="back-btn" onClick={() => setSelectedPoll(null)}>
            ← Back
          </button>
          <h2>Poll Details</h2>
        </div>
        
        <div className="poll-detail-content">
          <div className="poll-detail-question">
            <h3>{selectedPoll.question}</h3>
            <div className="poll-detail-meta">
              <span>Created: {formatDate(selectedPoll.createdAt)}</span>
              <span>Ended: {formatDate(selectedPoll.endedAt)}</span>
              <span>Duration: {formatDuration(selectedPoll.createdAt, selectedPoll.endedAt)}</span>
            </div>
          </div>

          <div className="poll-detail-stats">
            <div className="stat-card">
              <span className="stat-label">Total Answers</span>
              <span className="stat-value">{selectedPoll.totalAnswers}</span>
            </div>
          </div>

          <div className="poll-detail-results">
            <h4>Results</h4>
            {selectedPoll.options.map((option, index) => {
              const votes = selectedPoll.results[index] || 0;
              const percentage = selectedPoll.totalAnswers > 0 
                ? (votes / selectedPoll.totalAnswers) * 100 
                : 0;
              const barWidth = maxVotes > 0 ? (votes / maxVotes) * 100 : 0;
              const isCorrect = selectedPoll.correctAnswer !== undefined && 
                               selectedPoll.correctAnswer === index;

              return (
                <div 
                  key={index} 
                  className={`detail-result-item ${isCorrect ? 'correct-answer' : ''}`}
                >
                  <div className="detail-result-header">
                    <div className="detail-result-left">
                      <span className="detail-result-option">{option}</span>
                      {isCorrect && (
                        <span className="detail-correct-badge">✓ Correct Answer</span>
                      )}
                    </div>
                    <span className="detail-result-count">
                      {votes} {votes === 1 ? 'vote' : 'votes'} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="detail-result-bar-container">
                    <div
                      className="detail-result-bar"
                      style={{ width: `${barWidth}%` }}
                    >
                      <div className="detail-result-bar-fill" style={{ width: '100%' }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="past-polls">
      <div className="past-polls-header">
        <h2>Past Poll Results</h2>
        <button className="close-btn" onClick={onClose}>×</button>
      </div>

      <div className="past-polls-list">
        {pastPolls.length === 0 ? (
          <div className="no-past-polls">
            <p>No past polls yet. Create and end polls to see their results here.</p>
          </div>
        ) : (
          pastPolls.map((poll) => (
            <div 
              key={poll.id} 
              className="past-poll-item"
              onClick={() => setSelectedPoll(poll)}
            >
              <div className="past-poll-question">
                <h3>{poll.question}</h3>
              </div>
              <div className="past-poll-info">
                <div className="past-poll-meta">
                  <span className="past-poll-date">{formatDate(poll.endedAt)}</span>
                  <span className="past-poll-answers">{poll.totalAnswers} answers</span>
                </div>
                <div className="past-poll-summary">
                  {poll.options.map((option, index) => {
                    const votes = poll.results[index] || 0;
                    const isCorrect = poll.correctAnswer !== undefined && 
                                     poll.correctAnswer === index;
                    return (
                      <span 
                        key={index} 
                        className={`past-poll-option ${isCorrect ? 'correct' : ''}`}
                      >
                        {String.fromCharCode(65 + index)}: {votes}
                        {isCorrect && ' ✓'}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default PastPolls;


