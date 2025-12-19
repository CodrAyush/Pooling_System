const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Configure CORS for Socket.io
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

app.use(cors());
app.use(express.json());

// Store active polls and sessions
const polls = new Map(); // pollId -> poll data
const students = new Map(); // socketId -> student data
const teachers = new Map(); // socketId -> teacher data
const chatMessages = []; // Store chat messages
const pastPolls = new Map(); // teacherSocketId -> array of past poll results

// Generate unique IDs
const generateId = () => Math.random().toString(36).substring(2, 15);

// Helper function to save poll to history
const savePollToHistory = (teacherSocketId, poll) => {
  if (!teacherSocketId || !poll) return;
  
  const pollHistory = {
    id: poll.id,
    question: poll.question,
    options: poll.options,
    results: { ...poll.results },
    totalAnswers: Object.keys(poll.answers).length,
    correctAnswer: poll.correctAnswer,
    createdAt: poll.createdAt,
    endedAt: Date.now()
  };

  if (!pastPolls.has(teacherSocketId)) {
    pastPolls.set(teacherSocketId, []);
  }
  
  const history = pastPolls.get(teacherSocketId);
  history.push(pollHistory);
  
  // Keep only last 50 polls per teacher
  if (history.length > 50) {
    history.shift();
  }
  
  console.log('Saved poll to history for teacher:', teacherSocketId, 'Total polls:', history.length);
};

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Teacher joins
  socket.on('teacher:join', () => {
    teachers.set(socket.id, { socketId: socket.id, pollId: null });
    socket.emit('teacher:joined', { socketId: socket.id });
    // Broadcast updated participants list
    broadcastParticipants();
  });

  // Student joins
  socket.on('student:join', (data) => {
    const { name } = data;
    if (!name || name.trim() === '') {
      socket.emit('error', { message: 'Name is required' });
      return;
    }
    
    students.set(socket.id, {
      socketId: socket.id,
      name: name.trim(),
      pollId: null,
      hasAnswered: false,
      answer: null
    });
    
    socket.emit('student:joined', { socketId: socket.id, name: name.trim() });
    // Broadcast updated participants list
    broadcastParticipants();
  });

  // Teacher creates a new poll
  socket.on('teacher:createPoll', (data) => {
    const teacher = teachers.get(socket.id);
    if (!teacher) {
      socket.emit('error', { message: 'Not authorized as teacher' });
      return;
    }

    const { question, options, timeLimit = 60, correctAnswer = null } = data;
    
    if (!question || !options || options.length < 2) {
      socket.emit('error', { message: 'Question and at least 2 options are required' });
      return;
    }

    // Validate correct answer if provided
    if (correctAnswer !== null && (correctAnswer < 0 || correctAnswer >= options.length)) {
      socket.emit('error', { message: 'Invalid correct answer index' });
      return;
    }

    // Check if teacher can create a new poll
    if (teacher.pollId) {
      const currentPoll = polls.get(teacher.pollId);
      if (currentPoll && currentPoll.status === 'active') {
        // Check if all students have answered
        const allAnswered = Array.from(students.values())
          .filter(s => s.pollId === teacher.pollId)
          .every(s => s.hasAnswered);
        
        if (!allAnswered) {
          socket.emit('error', { message: 'Cannot create new poll. Wait for all students to answer the current question.' });
          return;
        }
        
        // Save current poll to history before creating new one
        currentPoll.status = 'ended';
        savePollToHistory(socket.id, currentPoll);
      }
    }

    const pollId = generateId();
    const poll = {
      id: pollId,
      question,
      options,
      timeLimit: timeLimit * 1000, // Convert to milliseconds
      status: 'active',
      createdAt: Date.now(),
      answers: {},
      results: {},
      correctAnswer: correctAnswer !== null ? correctAnswer : undefined
    };

    // Initialize results
    options.forEach((option, index) => {
      poll.results[index] = 0;
    });

    polls.set(pollId, poll);
    teacher.pollId = pollId;

    // Reset all students' answer status for this poll
    students.forEach(student => {
      student.pollId = pollId;
      student.hasAnswered = false;
      student.answer = null;
    });

    // Broadcast new poll to all students
    io.emit('poll:new', poll);

    // Send confirmation to teacher
    socket.emit('poll:created', poll);

    // Auto-end poll after time limit
    setTimeout(() => {
      const activePoll = polls.get(pollId);
      if (activePoll && activePoll.status === 'active') {
        activePoll.status = 'ended';
        // Save to past polls
        savePollToHistory(socket.id, activePoll);
        io.emit('poll:ended', { pollId, results: activePoll.results });
      }
    }, poll.timeLimit);
  });

  // Student submits answer
  socket.on('student:submitAnswer', (data) => {
    const student = students.get(socket.id);
    if (!student) {
      socket.emit('error', { message: 'Not authorized as student' });
      return;
    }

    const { pollId, answer } = data;
    const poll = polls.get(pollId);

    if (!poll) {
      socket.emit('error', { message: 'Poll not found' });
      return;
    }

    if (poll.status !== 'active') {
      socket.emit('error', { message: 'Poll is not active' });
      return;
    }

    if (student.hasAnswered) {
      socket.emit('error', { message: 'You have already answered this poll' });
      return;
    }

    if (answer < 0 || answer >= poll.options.length) {
      socket.emit('error', { message: 'Invalid answer option' });
      return;
    }

    // Record answer
    student.pollId = pollId;
    student.hasAnswered = true;
    student.answer = answer;
    poll.answers[socket.id] = answer;
    poll.results[answer] = (poll.results[answer] || 0) + 1;

    // Broadcast updated results
    io.emit('poll:results', {
      pollId,
      results: poll.results,
      totalAnswers: Object.keys(poll.answers).length
    });

    socket.emit('answer:submitted', { pollId, answer });
  });

  // Get current poll status
  socket.on('poll:getStatus', () => {
    const teacher = teachers.get(socket.id);
    const student = students.get(socket.id);

    if (teacher && teacher.pollId) {
      const poll = polls.get(teacher.pollId);
      if (poll) {
        socket.emit('poll:status', {
          poll,
          canCreateNew: poll.status === 'ended' || 
            Array.from(students.values())
              .filter(s => s.pollId === teacher.pollId)
              .every(s => s.hasAnswered)
        });
      }
    } else if (student && student.pollId) {
      const poll = polls.get(student.pollId);
      if (poll) {
        socket.emit('poll:status', {
          poll,
          hasAnswered: student.hasAnswered,
          answer: student.answer
        });
      }
    }
  });

  // Teacher removes a student (bonus feature)
  socket.on('teacher:removeStudent', (data) => {
    const teacher = teachers.get(socket.id);
    if (!teacher) {
      socket.emit('error', { message: 'Not authorized as teacher' });
      return;
    }

    const { studentSocketId } = data;
    const student = students.get(studentSocketId);
    
    if (student && student.pollId === teacher.pollId) {
      // Remove student's answer if they had answered
      if (student.hasAnswered && student.answer !== null) {
        const poll = polls.get(teacher.pollId);
        if (poll && poll.results[student.answer] > 0) {
          poll.results[student.answer]--;
          delete poll.answers[studentSocketId];
        }
      }
      
      students.delete(studentSocketId);
      io.to(studentSocketId).emit('student:removed');
      // Give the student time to see the message before disconnecting
      setTimeout(() => {
        io.to(studentSocketId).disconnectSockets();
      }, 6000);
      
      // Broadcast updated results
      const poll = polls.get(teacher.pollId);
      if (poll) {
        io.emit('poll:results', {
          pollId: teacher.pollId,
          results: poll.results,
          totalAnswers: Object.keys(poll.answers).length
        });
      }
      
      // Broadcast updated participants list
      broadcastParticipants();
    }
  });

  // Get list of students (for teacher)
  socket.on('teacher:getStudents', () => {
    const teacher = teachers.get(socket.id);
    if (!teacher || !teacher.pollId) {
      socket.emit('students:list', []);
      return;
    }

    const studentList = Array.from(students.values())
      .filter(s => s.pollId === teacher.pollId)
      .map(s => ({
        socketId: s.socketId,
        name: s.name,
        hasAnswered: s.hasAnswered
      }));

    socket.emit('students:list', studentList);
  });

  // Chat functionality
  socket.on('chat:sendMessage', (data) => {
    const { sender, message, role } = data;
    
    if (!sender || !message || !message.trim()) {
      socket.emit('error', { message: 'Invalid message data' });
      return;
    }

    const messageData = {
      sender,
      message: message.trim(),
      role: role || 'student',
      timestamp: Date.now(),
    };

    // Store message (keep last 100 messages)
    chatMessages.push(messageData);
    if (chatMessages.length > 100) {
      chatMessages.shift();
    }

    console.log('Broadcasting chat message to all users:', {
      sender: messageData.sender,
      message: messageData.message,
      connectedUsers: io.sockets.sockets.size
    });

    // Broadcast to all connected users
    io.emit('chat:message', messageData);
  });

  // Helper function to broadcast participants list
  const broadcastParticipants = () => {
    const participants = [];
    
    // Add teacher
    if (teachers.size > 0) {
      participants.push({ name: 'Teacher', role: 'teacher' });
    }
    
    // Add students with socketId for kick out functionality
    const studentList = Array.from(students.values()).map(s => ({
      name: s.name,
      role: 'student',
      socketId: s.socketId
    }));
    
    participants.push(...studentList);
    
    // Broadcast to all connected users
    io.emit('chat:participants', participants);
  };

  // Get chat participants
  socket.on('chat:getParticipants', () => {
    broadcastParticipants();
  });

  // Send chat history to newly connected user
  socket.on('chat:getHistory', () => {
    socket.emit('chat:history', chatMessages.slice(-50)); // Last 50 messages
  });

  // Get past poll results (for teacher)
  socket.on('teacher:getPastPolls', () => {
    const teacher = teachers.get(socket.id);
    if (!teacher) {
      socket.emit('error', { message: 'Not authorized as teacher' });
      return;
    }

    const history = pastPolls.get(socket.id) || [];
    // Sort by most recent first
    const sortedHistory = history.sort((a, b) => b.endedAt - a.endedAt);
    
    socket.emit('teacher:pastPolls', sortedHistory);
    console.log('Sent past polls to teacher:', socket.id, 'Total:', sortedHistory.length);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    if (teachers.has(socket.id)) {
      teachers.delete(socket.id);
      // Broadcast updated participants list
      broadcastParticipants();
    }
    
    if (students.has(socket.id)) {
      const student = students.get(socket.id);
      if (student.pollId && student.hasAnswered) {
        const poll = polls.get(student.pollId);
        if (poll && poll.results[student.answer] > 0) {
          poll.results[student.answer]--;
          delete poll.answers[socket.id];
          
          // Broadcast updated results
          io.emit('poll:results', {
            pollId: student.pollId,
            results: poll.results,
            totalAnswers: Object.keys(poll.answers).length
          });
        }
      }
      students.delete(socket.id);
      // Broadcast updated participants list
      broadcastParticipants();
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

