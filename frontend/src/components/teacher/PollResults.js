import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { resetPoll } from '../../store/slices/pollSlice';
import './PollResults.css';

function PollResults({ poll, results, totalAnswers, timeRemaining = 0, pollStatus = 'idle', totalStudents = 0 }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const maxVotes = Math.max(...Object.values(results), 0);
  
  // Show percentages and correct answer only when poll is ended OR all students have answered
  const allStudentsAnswered = totalStudents > 0 && totalAnswers >= totalStudents;
  const shouldShowResults = pollStatus === 'ended' || allStudentsAnswered;
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate percentage for each option
  const calculatePercentage = (votes) => {
    return totalAnswers > 0 ? (votes / totalAnswers) * 100 : 0;
  };

  // Calculate progress bar width in pixels (based on percentage of total answers)
  const calculateBarWidth = (votes) => {
    if (totalAnswers === 0) return 0;
    const percentage = (votes / totalAnswers) * 100;
    // Options container is 678px wide
    return (percentage / 100) * 678;
  };

  // Check if text should be split (part white, part dark)
  const shouldSplitText = (option, barWidth) => {
    // Rough estimate: each character is about 8-10px wide
    // If bar width is less than text width, we need to split
    const estimatedTextWidth = option.length * 8;
    return barWidth > 0 && barWidth < estimatedTextWidth;
  };

  // Calculate how many characters should be white
  const getWhiteCharCount = (option, barWidth) => {
    const estimatedCharWidth = 8;
    return Math.floor(barWidth / estimatedCharWidth);
  };

  return (
    <div className="poll-results-wrapper" style={{width: '100%', minHeight: '100vh', position: 'relative', background: 'white', overflow: 'auto'}}>
      {/* View Poll History Button - Only show when poll has ended OR all students have answered */}
      {(pollStatus === 'ended' || allStudentsAnswered) && (
        <button
          onClick={() => navigate('/teacher/past-polls')}
          style={{
            position: 'absolute',
            right: '50%',
            marginRight: -633.5, // Center calculation: (1440 - 267) / 2 = 586.5, but need to account for card center
            top: 62,
            width: 267,
            height: 53,
            paddingLeft: 70,
            paddingRight: 70,
            paddingTop: 17,
            paddingBottom: 17,
            background: '#8F64E1',
            borderRadius: 34,
            border: 'none',
            color: 'white',
            fontSize: 18,
            fontFamily: 'Sora',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 5px 15px rgba(143, 100, 225, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <svg 
            width="18" 
            height="18" 
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <path 
              d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" 
              stroke="white" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
            <circle 
              cx="12" 
              cy="12" 
              r="3" 
              stroke="white" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
          <div style={{color: 'white', fontSize: 18, fontFamily: 'Sora', fontWeight: 600, whiteSpace: 'nowrap'}}>
            View Poll history
          </div>
        </button>
      )}

      {/* Question Label */}
      <div style={{
        width: 727,
        left: '50%',
        transform: 'translateX(-50%)',
        top: 269,
        position: 'absolute',
        color: 'black',
        fontSize: 22,
        fontFamily: 'Sora',
        fontWeight: 600,
        wordWrap: 'break-word',
        textAlign: 'left'
      }}>
        Question
      </div>

      {/* Question Card */}
      <div style={{
        width: 727,
        left: '50%',
        transform: 'translateX(-50%)',
        top: 322,
        position: 'absolute',
        borderRadius: 9,
        outline: '1px #AF8FF1 solid',
        outlineOffset: '-1px',
        flexDirection: 'column',
        gap: 14,
        display: 'inline-flex',
        overflow: 'hidden'
      }}>
        {/* Question Header */}
        <div style={{
          width: '100%',
          height: 50,
          paddingLeft: 16,
          background: 'linear-gradient(90deg, #343434 0%, #6E6E6E 100%)',
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          display: 'flex',
          alignItems: 'center'
        }}>
          <div style={{
            color: 'white',
            fontSize: 17,
            fontFamily: 'Sora',
            fontWeight: 600,
            wordWrap: 'break-word'
          }}>
            {poll.question}
          </div>
        </div>

        {/* Options */}
        <div style={{
          width: '100%',
          paddingLeft: 16,
          paddingRight: 16,
          paddingTop: 18,
          paddingBottom: 18,
          flexDirection: 'column',
          gap: 11,
          display: 'flex'
        }}>
          {poll.options.map((option, index) => {
            const votes = results[index] || 0;
            const percentage = calculatePercentage(votes);
            const barWidth = calculateBarWidth(votes);
            const isCorrectAnswer = poll.correctAnswer !== undefined && poll.correctAnswer === index;
            const hasVotes = votes > 0;

            return (
              <div
                key={index}
                style={{
                  width: 678,
                  height: 55,
                  paddingLeft: hasVotes ? 21 : 23,
                  paddingRight: hasVotes ? 21 : 23,
                  paddingTop: 26,
                  paddingBottom: 26,
                  position: 'relative',
                  borderRadius: 6,
                  outline: hasVotes ? '1.5px #8F64E1 solid' : '1px rgba(141.31, 141.31, 141.31, 0.19) solid',
                  outlineOffset: hasVotes ? '-1.5px' : '-1px',
                  background: hasVotes ? 'white' : '#F6F6F6',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10
                }}
              >
                {/* Progress Bar Background */}
                {hasVotes && barWidth > 0 && (
                  <div style={{
                    position: 'absolute',
                    left: -1.5,
                    top: -1.5,
                    height: 55,
                    width: `${barWidth}px`,
                    background: '#6766D5',
                    borderRadius: 6,
                    zIndex: 0
                  }}></div>
                )}

                {/* Option Number Circle */}
                <div style={{
                  width: 24,
                  height: 24,
                  paddingTop: 9,
                  paddingBottom: 10,
                  paddingLeft: 10,
                  paddingRight: 10,
                  background: 'white',
                  borderRadius: 22,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  zIndex: 1,
                  position: 'relative'
                }}>
                  <div style={{
                    color: '#6766D5',
                    fontSize: 11,
                    fontFamily: 'Sora',
                    fontWeight: 600,
                    wordWrap: 'break-word'
                  }}>
                    {index + 1}
                  </div>
                </div>

                {/* Option Text - Color changes based on progress bar */}
                <div style={{
                  fontSize: 16,
                  fontFamily: 'Sora',
                  fontWeight: hasVotes ? 600 : 400,
                  wordWrap: 'break-word',
                  flex: 1,
                  zIndex: 1,
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {hasVotes && shouldSplitText(option, barWidth) ? (
                    // Split text: white for part over bar, dark for rest
                    (() => {
                      const whiteCount = getWhiteCharCount(option, barWidth);
                      const whitePart = option.substring(0, whiteCount);
                      const darkPart = option.substring(whiteCount);
                      return (
                        <>
                          <span style={{color: 'white'}}>{whitePart}</span>
                          <span style={{color: '#080808'}}>{darkPart}</span>
                        </>
                      );
                    })()
                  ) : hasVotes ? (
                    <span style={{color: 'white'}}>{option}</span>
                  ) : (
                    <span style={{color: '#080808'}}>{option}</span>
                  )}
                </div>

                {/* Percentage - Only show when results should be displayed */}
                {shouldShowResults && (
                  <div style={{
                    position: 'absolute',
                    left: 625,
                    top: 18,
                    color: 'black',
                    fontSize: 16,
                    fontFamily: 'Sora',
                    fontWeight: 600,
                    wordWrap: 'break-word',
                    zIndex: 1
                  }}>
                    {percentage.toFixed(0)}%
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Ask a new question Button */}
      {shouldShowResults && (
        <button
          onClick={() => {
            // Reset poll state to allow creating a new poll
            dispatch(resetPoll());
          }}
          style={{
            width: 306,
            height: 58,
            paddingLeft: 70,
            paddingRight: 70,
            paddingTop: 17,
            paddingBottom: 17,
            left: '50%',
            transform: 'translateX(-50%)',
            marginLeft: 58, // Offset to align with right side of question card
            top: 704,
            position: 'absolute',
            background: 'linear-gradient(159deg, #8F64E1 0%, #1D68BD 100%)',
            borderRadius: 34,
            border: 'none',
            color: 'white',
            fontSize: 18,
            fontFamily: 'Sora',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            transition: 'transform 0.2s, box-shadow 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 5px 15px rgba(143, 100, 225, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{color: 'white', fontSize: 18, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>
            + Ask a new question
          </div>
        </button>
      )}
    </div>
  );
}

export default PollResults;
