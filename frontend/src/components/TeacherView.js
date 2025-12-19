import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { initializeSocket } from '../services/socketService';
import { setSocket, setConnected } from '../store/slices/socketSlice';
import { setRole, setSocketId, setStudents } from '../store/slices/userSlice';
import { setPoll, updateResults, setCanCreateNew, setPastPolls, setTimeRemaining, setPollStatus, resetPoll } from '../store/slices/pollSlice';
import CreatePollForm from './teacher/CreatePollForm';
import PollResults from './teacher/PollResults';
import PastPolls from './teacher/PastPolls';
import ChatButton from './chat/ChatButton';
import ChatPopup from './chat/ChatPopup';
import './TeacherView.css';

function TeacherView() {
  const dispatch = useDispatch();
  const { socket, connected } = useSelector((state) => state.socket);
  const { currentPoll, results, totalAnswers, canCreateNew, pastPolls, timeRemaining, pollStatus } = useSelector((state) => state.poll);
  const { students } = useSelector((state) => state.user);
  const [error, setError] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isPastPollsOpen, setIsPastPollsOpen] = useState(false);
  const timerIntervalRef = useRef(null);

  useEffect(() => {
    const socketInstance = initializeSocket();
    dispatch(setSocket(socketInstance));

    socketInstance.on('connect', () => {
      dispatch(setConnected(true));
      socketInstance.emit('teacher:join');
    });

    socketInstance.on('disconnect', () => {
      dispatch(setConnected(false));
    });

    socketInstance.on('teacher:joined', (data) => {
      dispatch(setRole('teacher'));
      dispatch(setSocketId(data.socketId));
      // Now that teacher is registered, fetch past polls and students
      socketInstance.emit('teacher:getPastPolls');
      socketInstance.emit('teacher:getStudents');
    });

    socketInstance.on('poll:created', (poll) => {
      dispatch(setPoll(poll));
      dispatch(setCanCreateNew(false));
      dispatch(setPollStatus('active'));
      setError(null);
      fetchStudents();
      // Refresh past polls (previous poll was saved when creating new one)
      socketInstance.emit('teacher:getPastPolls');
      
      // Start timer
      if (poll.timeLimit) {
        startTimer(poll.timeLimit / 1000);
      }
    });

    socketInstance.on('poll:results', (data) => {
      dispatch(updateResults({
        results: data.results,
        totalAnswers: data.totalAnswers,
      }));
      // Check if all students have answered - if so, mark poll as ended
      // This will be checked again when students list is updated
    });

    socketInstance.on('poll:ended', (data) => {
      // Update results and status
      dispatch(updateResults({
        results: data.results,
      }));
      dispatch(setPollStatus('ended'));
      dispatch(setTimeRemaining(0));
      stopTimer();
      // Keep the poll data so results can be shown with percentages
      // Poll will be reset when user clicks "Ask a new question" in PollResults
      // Refresh past polls when a poll ends
      socketInstance.emit('teacher:getPastPolls');
    });

    socketInstance.on('poll:status', (data) => {
      if (data.poll) {
        dispatch(setPoll(data.poll));
        dispatch(setCanCreateNew(data.canCreateNew || false));
        if (data.poll.status === 'active' && data.poll.timeLimit) {
          const elapsed = (Date.now() - data.poll.createdAt) / 1000;
          const remaining = Math.max(0, data.poll.timeLimit / 1000 - elapsed);
          startTimer(remaining);
        } else {
          dispatch(setPollStatus(data.poll.status));
        }
      }
    });

    socketInstance.on('students:list', (studentList) => {
      dispatch(setStudents(studentList));
    });

    socketInstance.on('teacher:pastPolls', (polls) => {
      dispatch(setPastPolls(polls));
    });

    socketInstance.on('error', (data) => {
      setError(data.message);
      setTimeout(() => setError(null), 5000);
    });

    // Request current status
    // Note: teacher:getPastPolls and teacher:getStudents are called after teacher:joined event
    socketInstance.emit('poll:getStatus');

    return () => {
      socketInstance.off('connect');
      socketInstance.off('disconnect');
      socketInstance.off('teacher:joined');
      socketInstance.off('poll:created');
      socketInstance.off('poll:results');
      socketInstance.off('poll:ended');
      socketInstance.off('poll:status');
      socketInstance.off('students:list');
      socketInstance.off('teacher:pastPolls');
      socketInstance.off('error');
    };
  }, [dispatch]);

  // Check if all students have answered and mark poll as ended
  useEffect(() => {
    if (currentPoll && pollStatus === 'active' && students.length > 0 && totalAnswers >= students.length) {
      dispatch(setPollStatus('ended'));
    }
  }, [currentPoll, pollStatus, students.length, totalAnswers, dispatch]);

  const fetchStudents = useCallback(() => {
    if (socket) {
      socket.emit('teacher:getStudents');
    }
  }, [socket]);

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
        dispatch(setTimeRemaining(0));
      }
    }, 1000);

    timerIntervalRef.current = interval;
  }, [dispatch, stopTimer]);

  const handlePollCreated = () => {
    fetchStudents();
  };

  // Show only CreatePollForm when there's no active poll
  if (canCreateNew && !currentPoll) {
    return (
      <div className="teacher-view-create-poll">
        <CreatePollForm 
          canCreateNew={canCreateNew}
          currentPoll={currentPoll}
          onPollCreated={handlePollCreated}
        />
        {error && (
          <div className="error-message" style={{ position: 'absolute', top: 20, left: 20, right: 20, zIndex: 1000 }}>
            {error}
          </div>
        )}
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

  // Show full dashboard when there's an active poll or results
  return (
    <div className="teacher-view">
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="teacher-content">
        {currentPoll ? (
          // Show results when poll exists (active or ended)
          <PollResults
            poll={currentPoll}
            results={results}
            totalAnswers={totalAnswers}
            timeRemaining={timeRemaining}
            pollStatus={pollStatus}
            totalStudents={students.length}
          />
        ) : (
          // Show creation form only when no poll exists
          <CreatePollForm 
            canCreateNew={canCreateNew}
            currentPoll={currentPoll}
            onPollCreated={handlePollCreated}
          />
        )}
      </div>

      {isPastPollsOpen && (
        <div className="past-polls-overlay" onClick={() => setIsPastPollsOpen(false)}>
          <div className="past-polls-container" onClick={(e) => e.stopPropagation()}>
            <PastPolls 
              pastPolls={pastPolls} 
              onClose={() => setIsPastPollsOpen(false)} 
            />
          </div>
        </div>
      )}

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

export default TeacherView;

