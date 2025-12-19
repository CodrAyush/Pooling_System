import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { initializeSocket } from '../services/socketService';
import { setSocket, setConnected } from '../store/slices/socketSlice';
import { setRole, setSocketId, setName, setHasAnswered, setAnswer } from '../store/slices/userSlice';
import { setPoll, updateResults, setPollStatus, setTimeRemaining } from '../store/slices/pollSlice';
import StudentNameForm from './student/StudentNameForm';
import PollQuestion from './student/PollQuestion';
import StudentResults from './student/StudentResults';
import ChatButton from './chat/ChatButton';
import ChatPopup from './chat/ChatPopup';
import logo from '../assets/logo.svg';
import './StudentView.css';

function StudentView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { socket, connected } = useSelector((state) => state.socket);
  const { currentPoll, results, totalAnswers, timeRemaining, pollStatus } = useSelector((state) => state.poll);
  const { name, hasAnswered, answer } = useSelector((state) => state.user);
  const [error, setError] = useState(null);
  const [isKickedOut, setIsKickedOut] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const timerIntervalRef = useRef(null);

  // Clear previous student data on mount (fresh start each time)
  useEffect(() => {
    // Clear any old localStorage data
    localStorage.removeItem('studentName');
    // Clear sessionStorage to ensure fresh start
    sessionStorage.removeItem('studentName');
    // Reset Redux state
    dispatch(setName(''));
  }, [dispatch]);

  const stopTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback((seconds) => {
    stopTimer();
    let remaining = seconds;
    dispatch(setTimeRemaining(remaining));

    const interval = setInterval(() => {
      remaining--;
      dispatch(setTimeRemaining(remaining));

      if (remaining <= 0) {
        clearInterval(interval);
        dispatch(setPollStatus('ended'));
      }
    }, 1000);

    timerIntervalRef.current = interval;
  }, [dispatch, stopTimer]);

  useEffect(() => {
    const socketInstance = initializeSocket();
    dispatch(setSocket(socketInstance));

    socketInstance.on('connect', () => {
      dispatch(setConnected(true));
      if (name) {
        socketInstance.emit('student:join', { name });
      }
    });

    socketInstance.on('disconnect', () => {
      dispatch(setConnected(false));
    });

    socketInstance.on('student:joined', (data) => {
      dispatch(setRole('student'));
      dispatch(setSocketId(data.socketId));
    });

    socketInstance.on('poll:new', (poll) => {
      dispatch(setPoll(poll));
      dispatch(setPollStatus('active'));
      dispatch(setHasAnswered(false));
      dispatch(setAnswer(null));
      startTimer(poll.timeLimit / 1000);
    });

    socketInstance.on('poll:results', (data) => {
      dispatch(updateResults({
        results: data.results,
        totalAnswers: data.totalAnswers,
      }));
    });

    socketInstance.on('poll:ended', (data) => {
      dispatch(setPollStatus('ended'));
      dispatch(updateResults({
        results: data.results,
      }));
      stopTimer();
    });

    socketInstance.on('answer:submitted', (data) => {
      dispatch(setHasAnswered(true));
      dispatch(setAnswer(data.answer));
    });

    socketInstance.on('poll:status', (data) => {
      if (data.poll) {
        dispatch(setPoll(data.poll));
        dispatch(setHasAnswered(data.hasAnswered || false));
        dispatch(setAnswer(data.answer || null));
        
        if (data.poll.status === 'active' && !data.hasAnswered) {
          const elapsed = (Date.now() - data.poll.createdAt) / 1000;
          const remaining = Math.max(0, data.poll.timeLimit / 1000 - elapsed);
          startTimer(remaining);
        } else {
          dispatch(setPollStatus(data.poll.status));
        }
      }
    });

    socketInstance.on('error', (data) => {
      setError(data.message);
      setTimeout(() => setError(null), 5000);
    });

    socketInstance.on('student:removed', () => {
      setIsKickedOut(true);
      stopTimer();
      // Navigate to home after showing the message
      setTimeout(() => {
        socketInstance.disconnect();
        navigate('/');
      }, 5000);
    });

    // Request current status if already connected
    if (socketInstance.connected && name) {
      socketInstance.emit('student:join', { name });
      socketInstance.emit('poll:getStatus');
    }

    return () => {
      stopTimer();
      socketInstance.off('connect');
      socketInstance.off('disconnect');
      socketInstance.off('student:joined');
      socketInstance.off('poll:new');
      socketInstance.off('poll:results');
      socketInstance.off('poll:ended');
      socketInstance.off('answer:submitted');
      socketInstance.off('poll:status');
      socketInstance.off('error');
      socketInstance.off('student:removed');
    };
  }, [dispatch, name, navigate, startTimer, stopTimer]);

  const handleNameSubmit = (studentName) => {
    // Use sessionStorage instead of localStorage (clears when tab closes)
    sessionStorage.setItem('studentName', studentName);
    dispatch(setName(studentName));
    if (socket && socket.connected) {
      socket.emit('student:join', { name: studentName });
      socket.emit('poll:getStatus');
    }
  };

  if (!name) {
    return (
      <div className="student-view">
        <StudentNameForm onSubmit={handleNameSubmit} />
      </div>
    );
  }

  if (isKickedOut) {
    return (
      <div style={{width: '100%', minHeight: '100vh', position: 'relative', background: 'white', overflow: 'auto'}}>
        {/* Badge */}
        <div style={{
          width: 134, 
          height: 31, 
          paddingLeft: 9, 
          paddingRight: 9, 
          left: '50%',
          transform: 'translateX(-50%)',
          top: 382, 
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

        {/* Message Section */}
        <div style={{
          width: 981, 
          left: '50%',
          transform: 'translateX(-50%)',
          top: 439, 
          position: 'absolute', 
          flexDirection: 'column', 
          justifyContent: 'flex-start', 
          alignItems: 'center', 
          display: 'inline-flex'
        }}>
          <div style={{
            flexDirection: 'column', 
            justifyContent: 'flex-start', 
            alignItems: 'center', 
            display: 'flex'
          }}>
            <div style={{
              width: 737, 
              flexDirection: 'column', 
              justifyContent: 'flex-start', 
              alignItems: 'center', 
              gap: 5, 
              display: 'flex',
              textAlign: 'center'
            }}>
              <div style={{
                color: 'black', 
                fontSize: 40, 
                fontFamily: 'Sora', 
                fontWeight: 400, 
                wordWrap: 'break-word',
                width: '100%'
              }}>
                You've been Kicked out !
              </div>
              <div style={{
                color: 'rgba(0, 0, 0, 0.5)', 
                fontSize: 19, 
                fontFamily: 'Sora', 
                fontWeight: 400, 
                wordWrap: 'break-word',
                width: '100%',
                lineHeight: '25px'
              }}>
                Looks like the teacher had removed you from the poll system. Please{' '}
                <br />
                Try again sometime.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="student-view">
      {!currentPoll ? (
        <div className="student-waiting-screen" style={{width: '100%', minHeight: '100vh', position: 'relative', background: 'white', overflow: 'auto'}}>
          {/* Badge */}
          <div style={{
            width: 134, 
            height: 31, 
            paddingLeft: 9, 
            paddingRight: 9, 
            left: '50%',
            transform: 'translateX(-50%)',
            top: 359, 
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

          {/* Loading Indicator Circle */}
          <div style={{
            width: 57, 
            height: 58, 
            left: '50%',
            transform: 'translateX(-50%)',
            top: 430, 
            position: 'absolute', 
            background: '#500ECE', 
            borderRadius: '9999px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div style={{
              width: 40,
              height: 40,
              border: '4px solid white',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
          </div>

          {/* Waiting Message */}
          <div style={{
            width: 737, 
            left: '50%',
            transform: 'translateX(-50%)',
            top: 522, 
            position: 'absolute', 
            textAlign: 'center', 
            color: 'black', 
            fontSize: 33, 
            fontFamily: 'Sora', 
            fontWeight: 600, 
            wordWrap: 'break-word'
          }}>
            Wait for the teacher to ask questions..
          </div>
        </div>
      ) : (
        <>
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="student-content">
        {!currentPoll ? (
          <div className="student-waiting-screen">
            {/* Badge */}
            <div style={{
              width: 134, 
              height: 31, 
              paddingLeft: 9, 
              paddingRight: 9, 
              left: '50%',
              transform: 'translateX(-50%)',
              top: 359, 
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

            {/* Loading Indicator Circle */}
            <div style={{
              width: 57, 
              height: 58, 
              left: '50%',
              transform: 'translateX(-50%)',
              top: 430, 
              position: 'absolute', 
              background: '#500ECE', 
              borderRadius: '9999px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div style={{
                width: 40,
                height: 40,
                border: '4px solid white',
                borderTopColor: 'transparent',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
            </div>

            {/* Waiting Message */}
            <div style={{
              width: 737, 
              left: '50%',
              transform: 'translateX(-50%)',
              top: 522, 
              position: 'absolute', 
              textAlign: 'center', 
              color: 'black', 
              fontSize: 33, 
              fontFamily: 'Sora', 
              fontWeight: 600, 
              wordWrap: 'break-word'
            }}>
              Wait for the teacher to ask questions..
            </div>
          </div>
        ) : hasAnswered || pollStatus === 'ended' ? (
          <StudentResults
            poll={currentPoll}
            results={results}
            totalAnswers={totalAnswers}
            userAnswer={answer}
          />
        ) : (
          <PollQuestion
            poll={currentPoll}
            timeRemaining={timeRemaining}
          />
        )}
          </div>
        </>
      )}

      {!isKickedOut && name && (
        <>
          <ChatButton onClick={() => setIsChatOpen(true)} />
          <ChatPopup
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            role="student"
            userName={name}
          />
        </>
      )}
    </div>
  );
}

export default StudentView;

