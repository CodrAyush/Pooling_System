import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.svg';
import './CreatePollForm.css';

function CreatePollForm({ canCreateNew, currentPoll, onPollCreated }) {
  const navigate = useNavigate();
  const { socket } = useSelector((state) => state.socket);
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [timeLimit, setTimeLimit] = useState(60);
  const [correctAnswer, setCorrectAnswer] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);

  const timeOptions = [30, 60, 90, 120, 180, 300];

  const handleAddOption = () => {
    if (options.length < 6) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
      // Reset correct answer if the removed option was selected
      if (correctAnswer === index) {
        setCorrectAnswer(null);
      } else if (correctAnswer > index) {
        setCorrectAnswer(correctAnswer - 1);
      }
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
    // Clear correct answer if the option is cleared
    if (!value.trim() && correctAnswer === index) {
      setCorrectAnswer(null);
    }
  };

  const handleCorrectAnswerChange = (index) => {
    setCorrectAnswer(correctAnswer === index ? null : index);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!question.trim()) {
      alert('Please enter a question');
      return;
    }

    if (question.length > 100) {
      alert('Question must be 100 characters or less');
      return;
    }

    const validOptions = options.filter(opt => opt.trim() !== '');
    if (validOptions.length < 2) {
      alert('Please provide at least 2 options');
      return;
    }

    // Map correct answer to valid options index
    let mappedCorrectAnswer = null;
    if (correctAnswer !== null) {
      let validIndex = 0;
      for (let i = 0; i < options.length; i++) {
        if (options[i] && options[i].trim() !== '') {
          if (i === correctAnswer) {
            mappedCorrectAnswer = validIndex;
            break;
          }
          validIndex++;
        }
      }
    }

    setIsSubmitting(true);

    socket.emit('teacher:createPoll', {
      question: question.trim(),
      options: validOptions,
      timeLimit: parseInt(timeLimit),
      correctAnswer: mappedCorrectAnswer,
    });

    // Reset form
    setQuestion('');
    setOptions(['', '']);
    setTimeLimit(60);
    setCorrectAnswer(null);
    
    setTimeout(() => {
      setIsSubmitting(false);
      if (onPollCreated) onPollCreated();
    }, 1000);
  };

  if (!canCreateNew && currentPoll) {
    return (
      <div style={{width: '100%', height: '100%', position: 'relative', background: 'white', overflow: 'hidden'}}>
        <div style={{width: 759, left: 123, top: 128, position: 'absolute', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 69, display: 'inline-flex'}}>
          <div style={{height: 121, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 34, display: 'flex'}}>
            <div style={{width: 737, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 12, display: 'flex'}}>
              <div style={{alignSelf: 'stretch', textAlign: 'center'}}>
                <span style={{color: 'black', fontSize: 40, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word'}}>Active Poll</span>
              </div>
              <div style={{alignSelf: 'stretch', color: 'rgba(0, 0, 0, 0.50)', fontSize: 19, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word', textAlign: 'center'}}>
                Wait for all students to answer or for the poll to end before creating a new one.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate minimum height based on number of options
  // Options section starts at 553px, each option adds 72px
  // Ask Question button is positioned at: 553 + (options.length * 72) + 120
  // Add button height (57.58px) + padding (50px)
  const askQuestionTop = 553 + (options.length * 72) + 120;
  const minHeight = Math.max(1000, askQuestionTop + 57.58 + 50);

  return (
    <div style={{width: '100%', minHeight: `${minHeight}px`, position: 'relative', background: 'white', overflow: 'auto'}}>
      {/* Badge */}
      <div style={{
        width: 134, 
        height: 31, 
        paddingLeft: 9, 
        paddingRight: 9, 
        left: 134, 
        top: 81, 
        position: 'absolute', 
        background: 'linear-gradient(90deg, #7565D9 0%, #4D0ACD 100%)', 
        borderRadius: 24, 
        justifyContent: 'center', 
        alignItems: 'center', 
        gap: 7, 
        display: 'inline-flex'
      }}>
        <img src={logo} alt="Intervue Poll Logo" style={{width: 14.66, height: 14.65}} />
        <div style={{justifyContent: 'center', display: 'flex', flexDirection: 'column', color: 'white', fontSize: 14, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>
          Intervue Poll
        </div>
      </div>

      {/* Past Polls Button - Only show when poll has ended (not shown in CreatePollForm as it's only visible when no poll exists) */}

      {/* Header Section */}
      <div style={{width: 759, height: 121, left: 123, top: 128, position: 'absolute', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 69, display: 'inline-flex'}}>
        <div style={{height: 121, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 34, display: 'flex'}}>
          <div style={{width: 737, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 12, display: 'flex'}}>
            <div style={{alignSelf: 'stretch', textAlign: 'left'}}>
              <span style={{color: 'black', fontSize: 40, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word'}}>Let's </span>
              <span style={{color: 'black', fontSize: 40, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>Get Started</span>
            </div>
            <div style={{alignSelf: 'stretch', color: 'rgba(0, 0, 0, 0.50)', fontSize: 19, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word', textAlign: 'left'}}>
              you'll have the ability to create and manage polls, ask questions, and monitor your students' responses in real-time.
            </div>
          </div>
        </div>
      </div>

      {/* Question Input Section */}
      <div style={{width: 865, left: 123, top: 283, position: 'absolute', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 19, display: 'inline-flex'}}>
        <div style={{alignSelf: 'stretch', justifyContent: 'space-between', alignItems: 'center', display: 'inline-flex'}}>
          <div style={{color: 'black', fontSize: 20, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>Enter your question</div>
          <div style={{position: 'relative'}}>
            <div 
              onClick={() => setShowTimeDropdown(!showTimeDropdown)}
              style={{
                width: 170, 
                height: 43, 
                paddingLeft: 18, 
                paddingRight: 18, 
                paddingTop: 10, 
                paddingBottom: 10, 
                background: '#F1F1F1', 
                borderRadius: 7, 
                flexDirection: 'column', 
                justifyContent: 'flex-start', 
                alignItems: 'flex-start', 
                gap: 10, 
                display: 'inline-flex',
                cursor: 'pointer'
              }}
            >
              <div style={{justifyContent: 'flex-start', alignItems: 'flex-end', gap: 5, display: 'inline-flex'}}>
                <div style={{width: 110, height: 20, color: 'black', fontSize: 18, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word'}}>
                  {timeLimit} seconds
                </div>
                <div style={{width: 19.2, height: 18.2, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <svg width="19" height="18" viewBox="0 0 19 18" fill="none" style={{transform: showTimeDropdown ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s'}}>
                    <path d="M9.5 13.5L3.5 7.5H15.5L9.5 13.5Z" fill="black"/>
                  </svg>
                </div>
              </div>
            </div>
            {showTimeDropdown && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'white',
                border: '1px solid #F1F1F1',
                borderRadius: 7,
                marginTop: 5,
                zIndex: 1000,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                {timeOptions.map((time) => (
                  <div
                    key={time}
                    onClick={() => {
                      setTimeLimit(time);
                      setShowTimeDropdown(false);
                    }}
                    style={{
                      padding: '10px 18px',
                      cursor: 'pointer',
                      fontSize: 18,
                      fontFamily: 'Sora',
                      color: 'black',
                      borderBottom: '1px solid #F1F1F1'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#F1F1F1'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                  >
                    {time} seconds
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div style={{position: 'relative', width: 865, height: 174}}>
          <textarea
            value={question}
            onChange={(e) => {
              if (e.target.value.length <= 100) {
                setQuestion(e.target.value);
              }
            }}
            placeholder="Enter your question here..."
            style={{
              width: '100%',
              height: '100%',
              background: '#F2F2F2',
              borderRadius: 2,
              border: 'none',
              padding: '20px 21px',
              fontSize: 18,
              fontFamily: 'Sora',
              fontWeight: 400,
              color: 'black',
              resize: 'none',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
          <div style={{
            position: 'absolute',
            left: 805,
            top: 181,
            color: 'black',
            fontSize: 15,
            fontFamily: 'Sora',
            fontWeight: 400,
            wordWrap: 'break-word',
            pointerEvents: 'none'
          }}>
            {question.length}/100
          </div>
        </div>
      </div>

      {/* Options Section */}
      <div style={{width: 507, left: 123, top: 553, position: 'absolute', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start', gap: 12, display: 'inline-flex'}}>
        <div style={{alignSelf: 'stretch', color: 'black', fontSize: 18, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>Edit Options</div>
        {options.map((option, index) => (
          <div key={index} style={{alignSelf: 'stretch', justifyContent: 'flex-start', alignItems: 'center', gap: 12, display: 'inline-flex'}}>
            <div style={{
              width: 24, 
              height: 24, 
              paddingTop: 9, 
              paddingBottom: 10, 
              paddingLeft: 10, 
              paddingRight: 10, 
              background: 'linear-gradient(244deg, #8F64E1 0%, #4E377B 100%)', 
              borderRadius: 22, 
              flexDirection: 'column', 
              justifyContent: 'center', 
              alignItems: 'center', 
              gap: 10, 
              display: 'inline-flex'
            }}>
              <div style={{
                width: 5, 
                justifyContent: 'center', 
                display: 'flex', 
                flexDirection: 'column', 
                color: 'white', 
                fontSize: 11, 
                fontFamily: 'Sora', 
                fontWeight: 600, 
                wordWrap: 'break-word'
              }}>
                {index + 1}
              </div>
            </div>
            <div style={{position: 'relative', width: 507, height: 60}}>
              <input
                type="text"
                value={option}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                placeholder={`Option ${index + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  background: '#F2F2F2',
                  borderRadius: 2,
                  border: 'none',
                  padding: '19px 23px',
                  fontSize: 18,
                  fontFamily: 'Sora',
                  fontWeight: 400,
                  color: 'black',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Is it Correct Section */}
      <div style={{left: 699, top: 553, position: 'absolute', color: 'black', fontSize: 18, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>Is it Correct?</div>
      {options.map((option, index) => {
        const isCorrect = correctAnswer === index;
        const topPosition = 613 + (index * 72); // 613 for first, 685 for second, etc.
        return (
          <div key={index} style={{left: 700, top: topPosition, position: 'absolute', justifyContent: 'flex-start', alignItems: 'center', gap: index === 0 ? 17 : 26, display: 'inline-flex'}}>
            {/* Yes Button */}
            <div 
              onClick={() => handleCorrectAnswerChange(index)}
              style={{justifyContent: 'flex-start', alignItems: index === 0 ? 'flex-start' : 'flex-end', gap: 5, display: 'flex', cursor: 'pointer'}}
            >
              <div style={{
                width: 22, 
                height: 22, 
                padding: 4, 
                background: 'white', 
                borderRadius: 11, 
                outline: isCorrect ? '2px #8F64E1 solid' : '2px #D9D9D9 solid', 
                outlineOffset: '-2px', 
                justifyContent: 'center', 
                alignItems: 'center', 
                display: 'flex',
                boxSizing: 'border-box'
              }}>
                {isCorrect && (
                  <div style={{width: 14, height: 14, background: '#8F64E1', borderRadius: 9999}} />
                )}
              </div>
              <div style={{width: 41, height: 20, color: 'black', fontSize: 17, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>Yes</div>
            </div>
            {/* No Button */}
            <div 
              onClick={() => {
                if (isCorrect) {
                  setCorrectAnswer(null);
                }
              }}
              style={{justifyContent: 'flex-start', alignItems: index === 0 ? 'flex-end' : 'flex-start', gap: 5, display: 'flex', cursor: 'pointer'}}
            >
              <div style={{
                width: 22, 
                height: 22, 
                padding: !isCorrect ? 4 : 0,
                background: !isCorrect ? 'white' : '#D9D9D9', 
                borderRadius: 11, 
                outline: !isCorrect ? '2px #8F64E1 solid' : 'none',
                outlineOffset: !isCorrect ? '-2px' : '0',
                border: !isCorrect ? 'none' : '1px #B4B4B4 solid',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box'
              }}>
                {!isCorrect && (
                  <div style={{width: 14, height: 14, background: '#8F64E1', borderRadius: 9999}} />
                )}
              </div>
              <div style={{color: 'black', fontSize: 17, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>No</div>
            </div>
          </div>
        );
      })}

      {/* Add More Option Button */}
      <button
        onClick={handleAddOption}
        disabled={options.length >= 6}
        style={{
          width: 169, 
          height: 45, 
          padding: 10, 
          left: 159, 
          top: 553 + (options.length * 72), // Dynamic position based on number of options
          position: 'absolute', 
          borderRadius: 11, 
          outline: '1px #7451B6 solid', 
          outlineOffset: '-1px', 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: 10, 
          display: 'inline-flex',
          background: 'white',
          border: 'none',
          cursor: options.length >= 6 ? 'not-allowed' : 'pointer',
          opacity: options.length >= 6 ? 0.5 : 1
        }}
      >
        <div style={{color: '#7C57C2', fontSize: 14, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>+ Add More option</div>
      </button>

      {/* Divider Line */}
      <div style={{width: '100%', height: 0, left: 0, top: 553 + (options.length * 72) + 100, position: 'absolute', outline: '1px #B6B6B6 solid', outlineOffset: '-0.50px'}}></div>

      {/* Ask Question Button */}
      <button
        onClick={handleSubmit}
        disabled={isSubmitting || !question.trim() || options.filter(opt => opt.trim()).length < 2}
        style={{
          width: 233.93, 
          height: 57.58, 
          paddingLeft: 70, 
          paddingRight: 70, 
          paddingTop: 17, 
          paddingBottom: 17, 
          left: 1134, 
          top: 553 + (options.length * 72) + 120, // Dynamic position based on number of options 
          position: 'absolute', 
          background: isSubmitting || !question.trim() || options.filter(opt => opt.trim()).length < 2 
            ? 'linear-gradient(159deg, #CCCCCC 0%, #999999 100%)' 
            : 'linear-gradient(159deg, #8F64E1 0%, #1D68BD 100%)', 
          borderRadius: 34, 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: 10, 
          display: 'inline-flex',
          border: 'none',
          cursor: isSubmitting || !question.trim() || options.filter(opt => opt.trim()).length < 2 ? 'not-allowed' : 'pointer',
          transition: 'transform 0.2s, box-shadow 0.2s'
        }}
        onMouseEnter={(e) => {
          if (!isSubmitting && question.trim() && options.filter(opt => opt.trim()).length >= 2) {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 5px 15px rgba(143, 100, 225, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        <div style={{color: 'white', fontSize: 18, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>
          {isSubmitting ? 'Creating...' : 'Ask Question'}
        </div>
      </button>
    </div>
  );
}

export default CreatePollForm;
