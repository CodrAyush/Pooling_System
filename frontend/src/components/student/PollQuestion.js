import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import './PollQuestion.css';

function PollQuestion({ poll, timeRemaining }) {
  const { socket } = useSelector((state) => state.socket);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    if (selectedOption === null) {
      alert('Please select an option');
      return;
    }

    setIsSubmitting(true);
    socket.emit('student:submitAnswer', {
      pollId: poll.id,
      answer: selectedOption,
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="poll-question-wrapper" style={{width: '100%', minHeight: '100vh', position: 'relative', background: 'white', overflow: 'auto'}}>
      {/* Question Number and Timer Container */}
      <div style={{
        width: 727,
        left: '50%',
        transform: 'translateX(-50%)',
        top: 216,
        position: 'absolute',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        {/* Question Number */}
        <div style={{
          color: 'black',
          fontSize: 22,
          fontFamily: 'Sora',
          fontWeight: 600,
          wordWrap: 'break-word'
        }}>
          Question 1
        </div>

        {/* Timer */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8
        }}>
        <div style={{
          width: 24,
          height: 23.02,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" fill="#cb1206"/>
          </svg>
        </div>
        <div style={{
          color: '#cb1206',
          fontSize: 18,
          fontFamily: 'Sora',
          fontWeight: 600,
          wordWrap: 'break-word'
        }}>
          {formatTime(timeRemaining)}
        </div>
        </div>
      </div>

      {/* Question Card */}
      <div style={{
        width: 727,
        left: '50%',
        transform: 'translateX(-50%)',
        top: 269,
        position: 'absolute',
        border: '1px solid #af8ff1',
        borderRadius: 9,
        flexDirection: 'column',
        gap: 14,
        display: 'inline-flex',
        overflow: 'hidden'
      }}>
        {/* Question Header */}
        <div style={{
          width: '100%',
          height: 50,
          background: 'linear-gradient(90deg, #343434 0%, #6e6e6e 100%)',
          paddingLeft: 16,
          paddingRight: 0,
          paddingTop: 0,
          paddingBottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start'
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
            const isSelected = selectedOption === index;
            return (
              <div
                key={index}
                onClick={() => !isSubmitting && setSelectedOption(index)}
                style={{
                  width: '100%',
                  height: 55,
                  background: isSelected ? 'white' : '#f6f6f6',
                  border: isSelected ? '1.5px solid #8f64e1' : '1px solid rgba(141,141,141,0.19)',
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  paddingLeft: isSelected ? 21 : 23,
                  paddingRight: isSelected ? 21 : 23,
                  paddingTop: 26,
                  paddingBottom: 26,
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isSubmitting && !isSelected) {
                    e.currentTarget.style.background = '#f0f0f0';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSubmitting && !isSelected) {
                    e.currentTarget.style.background = '#f6f6f6';
                  }
                }}
              >
                {/* Option Number Circle */}
                <div style={{
                  width: 24,
                  height: 24,
                  paddingTop: 9,
                  paddingBottom: 10,
                  paddingLeft: 10,
                  paddingRight: 10,
                  background: isSelected 
                    ? 'linear-gradient(244deg, #8F64E1 0%, #4E377B 100%)' 
                    : '#8d8d8d',
                  borderRadius: 22,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <div style={{
                    color: 'white',
                    fontSize: 11,
                    fontFamily: 'Sora',
                    fontWeight: 600,
                    wordWrap: 'break-word'
                  }}>
                    {index + 1}
                  </div>
                </div>

                {/* Option Text */}
                <div style={{
                  color: '#2e2e2e',
                  fontSize: 16,
                  fontFamily: 'Sora',
                  fontWeight: isSelected ? 600 : 400,
                  wordWrap: 'break-word',
                  flex: 1
                }}>
                  {option}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={selectedOption === null || isSubmitting}
        style={{
          width: 233.93,
          height: 57.58,
          paddingLeft: 70,
          paddingRight: 70,
          paddingTop: 17,
          paddingBottom: 17,
          left: '50%',
          marginLeft: 123, // Offset to align with right side of question card (850 - 727/2 = 486.5, but using 123 for better alignment)
          top: 651,
          position: 'absolute',
          background: selectedOption === null || isSubmitting
            ? 'linear-gradient(159deg, #CCCCCC 0%, #999999 100%)'
            : 'linear-gradient(159deg, #8F64E1 0%, #1D68BD 100%)',
          borderRadius: 34,
          justifyContent: 'center',
          alignItems: 'center',
          gap: 10,
          display: 'inline-flex',
          border: 'none',
          cursor: selectedOption === null || isSubmitting ? 'not-allowed' : 'pointer',
          transition: 'transform 0.2s, box-shadow 0.2s'
        }}
        onMouseEnter={(e) => {
          if (selectedOption !== null && !isSubmitting) {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 5px 15px rgba(143, 100, 225, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        <div style={{
          color: 'white',
          fontSize: 18,
          fontFamily: 'Sora',
          fontWeight: 600,
          wordWrap: 'break-word'
        }}>
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </div>
      </button>
    </div>
  );
}

export default PollQuestion;
