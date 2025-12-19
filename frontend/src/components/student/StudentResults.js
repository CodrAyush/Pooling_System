import React from 'react';
import './StudentResults.css';

function StudentResults({ poll, results, totalAnswers, userAnswer }) {
  const maxVotes = Math.max(...Object.values(results), 0);

  return (
    <div className="student-results">
      <h2>Poll Results</h2>
      
      <div className="question-display">
        <h3>{poll.question}</h3>
      </div>

      <div className="results-stats">
        <div className="stat-item">
          <span className="stat-label">Total Answers:</span>
          <span className="stat-value">{totalAnswers}</span>
        </div>
        {userAnswer !== null && (
          <div className="stat-item">
            <span className="stat-label">Your Answer:</span>
            <span className="stat-value user-answer">
              {String.fromCharCode(65 + userAnswer)} - {poll.options[userAnswer]}
            </span>
          </div>
        )}
      </div>

      <div className="results-list">
        {poll.options.map((option, index) => {
          const votes = results[index] || 0;
          const percentage = totalAnswers > 0 ? (votes / totalAnswers) * 100 : 0;
          const barWidth = maxVotes > 0 ? (votes / maxVotes) * 100 : 0;
          const isUserAnswer = userAnswer === index;
          const isCorrectAnswer = poll.correctAnswer !== undefined && poll.correctAnswer === index;
          const isUserCorrect = isUserAnswer && isCorrectAnswer;
          const isUserWrong = isUserAnswer && !isCorrectAnswer && poll.correctAnswer !== undefined;

          return (
            <div 
              key={index} 
              className={`result-item ${
                isUserCorrect ? 'user-correct-answer' : 
                isUserWrong ? 'user-wrong-answer' : 
                isCorrectAnswer ? 'correct-answer-item' : 
                isUserAnswer ? 'user-answer-item' : ''
              }`}
            >
              <div className="result-header">
                <div className="result-left">
                  <span className="result-label">{String.fromCharCode(65 + index)}</span>
                  <span className="result-option">{option}</span>
                  {isUserAnswer && (
                    <span className="your-answer-badge">Your Answer</span>
                  )}
                  {isCorrectAnswer && (
                    <span className="correct-answer-badge">✓ Correct</span>
                  )}
                  {isUserCorrect && (
                    <span className="correct-indicator">🎉 Correct!</span>
                  )}
                  {isUserWrong && (
                    <span className="wrong-indicator">❌ Wrong</span>
                  )}
                </div>
                <span className="result-count">
                  {votes} {votes === 1 ? 'vote' : 'votes'} ({percentage.toFixed(1)}%)
                </span>
              </div>
              <div className="result-bar-container">
                <div
                  className="result-bar"
                  style={{ width: `${barWidth}%` }}
                >
                  <div className="result-bar-fill" style={{ width: '100%' }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default StudentResults;

