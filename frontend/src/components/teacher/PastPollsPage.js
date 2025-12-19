import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { initializeSocket } from '../../services/socketService';
import { setSocket, setConnected } from '../../store/slices/socketSlice';
import { setPastPolls } from '../../store/slices/pollSlice';
import ChatButton from '../chat/ChatButton';
import ChatPopup from '../chat/ChatPopup';
import './PastPollsPage.css';

function PastPollsPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { socket } = useSelector((state) => state.socket);
  const { pastPolls } = useSelector((state) => state.poll);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const socketInstance = initializeSocket();
    dispatch(setSocket(socketInstance));

    socketInstance.on('connect', () => {
      dispatch(setConnected(true));
      socketInstance.emit('teacher:join');
    });

    socketInstance.on('teacher:pastPolls', (polls) => {
      dispatch(setPastPolls(polls));
    });

    // Request past polls
    socketInstance.emit('teacher:getPastPolls');

    return () => {
      socketInstance.off('connect');
      socketInstance.off('teacher:pastPolls');
    };
  }, [dispatch]);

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

  return (
    <div className="past-polls-page" style={{width: '100%', minHeight: '100vh', position: 'relative', background: 'white', overflow: 'auto'}}>
      {/* Header */}
      <div style={{
        left: '50%',
        transform: 'translateX(-50%)',
        top: 77,
        position: 'absolute',
        textAlign: 'center',
        color: 'black',
        fontSize: 40,
        fontFamily: 'Sora',
        fontWeight: 400,
        wordWrap: 'break-word'
      }}>
        <span>View </span>
        <span style={{fontWeight: 600}}>Poll History</span>
      </div>

      {/* Scrollbar */}
      <div style={{
        width: 9,
        height: 659,
        left: 1399,
        top: 77,
        position: 'absolute',
        background: '#d9d9d9',
        borderRadius: 4
      }}>
        <div style={{
          width: 9,
          height: 189,
          background: '#828282',
          borderRadius: 4
        }}></div>
      </div>

      {/* Past Polls List */}
      <div style={{
        width: 727,
        left: '50%',
        transform: 'translateX(-50%)',
        top: 172,
        position: 'absolute',
        flexDirection: 'column',
        gap: 25,
        display: 'flex'
      }}>
        {pastPolls.length === 0 ? (
          <div style={{
            textAlign: 'center',
            color: '#666',
            fontSize: 18,
            fontFamily: 'Sora',
            padding: '40px 20px'
          }}>
            No past polls yet. Create and end polls to see their results here.
          </div>
        ) : (
          pastPolls.map((poll, pollIndex) => {
            const maxVotes = Math.max(...Object.values(poll.results), 0);
            const totalAnswers = Object.values(poll.results).reduce((sum, val) => sum + val, 0);

            return (
              <div key={poll.id} style={{
                flexDirection: 'column',
                gap: 25,
                display: 'flex'
              }}>
                {/* Question Number */}
                <div style={{
                  color: 'black',
                  fontSize: 22,
                  fontFamily: 'Sora',
                  fontWeight: 600,
                  wordWrap: 'break-word'
                }}>
                  Question {pollIndex + 1}
                </div>

                {/* Poll Card */}
                <div style={{
                  border: '1px solid #af8ff1',
                  borderRadius: 9,
                  flexDirection: 'column',
                  gap: 14,
                  display: 'flex',
                  overflow: 'hidden'
                }}>
                  {/* Question Header */}
                  <div style={{
                    width: '100%',
                    height: 50,
                    background: 'linear-gradient(90deg, #343434 0%, #6e6e6e 100%)',
                    paddingLeft: 16,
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
                      const votes = poll.results[index] || 0;
                      const percentage = totalAnswers > 0 ? (votes / totalAnswers) * 100 : 0;
                      const barWidth = maxVotes > 0 ? (votes / maxVotes) * 100 : 0;
                      const isCorrect = poll.correctAnswer !== undefined && poll.correctAnswer === index;

                      return (
                        <div
                          key={index}
                          style={{
                            width: '100%',
                            height: 55,
                            background: isCorrect ? 'white' : '#f6f6f6',
                            border: isCorrect ? '1.5px solid #8f64e1' : '1px solid rgba(141,141,141,0.19)',
                            borderRadius: 6,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            paddingLeft: isCorrect ? 21 : 23,
                            paddingRight: isCorrect ? 21 : 23,
                            paddingTop: 26,
                            paddingBottom: 26,
                            position: 'relative',
                            overflow: 'hidden'
                          }}
                        >
                          {/* Progress Bar Background */}
                          <div style={{
                            position: 'absolute',
                            left: isCorrect ? -1.5 : -1,
                            top: isCorrect ? -1.5 : -2,
                            height: 55,
                            width: `${barWidth}%`,
                            background: '#6766d5',
                            borderRadius: 6,
                            zIndex: 0
                          }}></div>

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
                              color: '#6766d5',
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
                            color: barWidth > 0 ? 'white' : '#2e2e2e',
                            fontSize: 16,
                            fontFamily: 'Sora',
                            fontWeight: isCorrect ? 600 : 400,
                            wordWrap: 'break-word',
                            flex: 1,
                            zIndex: 1,
                            position: 'relative'
                          }}>
                            {option}
                          </div>

                          {/* Percentage */}
                          <div style={{
                            color: 'black',
                            fontSize: 16,
                            fontFamily: 'Sora',
                            fontWeight: 600,
                            wordWrap: 'break-word',
                            zIndex: 1,
                            position: 'relative',
                            marginLeft: 'auto'
                          }}>
                            {percentage.toFixed(0)}%
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Back Button */}
      <button
        onClick={() => navigate('/teacher')}
        style={{
          position: 'absolute',
          left: 1091,
          top: 62,
          width: 256,
          height: 58,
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
        Back to Dashboard
      </button>

      <ChatButton onClick={() => setIsChatOpen(true)} />
      <ChatPopup
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        role="teacher"
        userName="Teacher"
      />
    </div>
  );
}

export default PastPollsPage;

