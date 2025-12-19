import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import './ChatPopup.css';

function ChatPopup({ isOpen, onClose, role, userName }) {
  const { socket } = useSelector((state) => state.socket);
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [participants, setParticipants] = useState([]);
  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);

  // Set up socket listeners (always active, not just when chat is open)
  useEffect(() => {
    if (!socket) {
      console.log('ChatPopup: Socket not available');
      return;
    }

    console.log('ChatPopup: Setting up chat listeners', { 
      socketConnected: socket.connected,
      role,
      userName 
    });

    // Listen for messages (always listen, even when chat is closed)
    const handleChatMessage = (data) => {
      console.log('Received chat message:', data, 'Current user:', userName);
      setMessages((prev) => {
        // Only check for duplicates if it's our own message (to prevent optimistic update duplicates)
        // Always show messages from others
        if (data.sender === userName) {
          // For our own messages, check if we already have it (from optimistic update)
          const messageExists = prev.some(
            msg => msg.sender === data.sender && 
                   msg.message === data.message && 
                   Math.abs(msg.timestamp - data.timestamp) < 3000
          );
          if (messageExists) {
            console.log('Duplicate own message detected, skipping');
            return prev;
          }
        }
        // Always add messages from others, or our own if not already present
        console.log('Adding message to state:', data.sender);
        return [...prev, data];
      });
    };

    // Listen for all participants (broadcasted to all users) - this is the source of truth for real-time updates
    const handleChatParticipants = (data) => {
      console.log('Received chat:participants event:', data, 'Current role:', role);
      if (data && Array.isArray(data)) {
        // For teachers, we need to preserve socketId if we have it
        if (role === 'teacher') {
          setParticipants(prev => {
            console.log('Updating participants for teacher. Previous:', prev, 'New:', data);
            // Create a map of existing socketIds
            const socketIdMap = new Map();
            prev.forEach(p => {
              if (p.role === 'student' && p.socketId) {
                socketIdMap.set(p.name, p.socketId);
              }
            });
            
            // Update with new broadcast data, preserving socketIds where possible
            const updated = data.map(p => {
              if (p.role === 'student' && socketIdMap.has(p.name)) {
                return { ...p, socketId: socketIdMap.get(p.name) };
              }
              return p;
            });
            
            console.log('Updated participants list:', updated);
            return updated;
          });
          
          // Request fresh students list to get socketIds for any remaining students (but don't override the list)
          if (socket && socket.connected) {
            setTimeout(() => {
              socket.emit('teacher:getStudents');
            }, 200);
          }
        } else {
          // For students, just update directly
          console.log('Updating participants for student:', data);
          setParticipants(data);
        }
      }
    };

    socket.on('chat:message', handleChatMessage);
    socket.on('chat:participants', handleChatParticipants);

    return () => {
      socket.off('chat:message', handleChatMessage);
      socket.off('chat:participants', handleChatParticipants);
    };
  }, [socket, userName]);

  // Load history and set up additional listeners when chat opens
  useEffect(() => {
    if (!socket || !isOpen) {
      return;
    }

    console.log('ChatPopup: Chat opened, loading history');

    // Load chat history when opening
    if (socket.connected) {
      socket.emit('chat:getHistory');
      socket.emit('chat:getParticipants');
    }

    // Request participants list
    if (role === 'teacher' && socket.connected) {
      socket.emit('teacher:getStudents');
    }

    // Listen for chat history
    const handleChatHistory = (history) => {
      console.log('Received chat history:', history);
      setMessages(history || []);
    };

    // Listen for participants list (for teacher) - ONLY used to add socketIds, NEVER rebuilds the list
    const handleStudentsList = (studentList) => {
      if (role === 'teacher') {
        console.log('Received students:list event:', studentList);
        // Create a map of socketIds by student name
        const socketIdMap = new Map();
        studentList.forEach(s => {
          socketIdMap.set(s.name, s.socketId);
        });
        
        // CRITICAL: Only add socketIds to existing participants, NEVER rebuild the list
        // chat:participants is the ONLY source of truth for who is in the list
        setParticipants(prev => {
          console.log('handleStudentsList - Previous participants:', prev);
          
          // If list is empty, don't rebuild - wait for chat:participants
          if (prev.length === 0) {
            console.log('Participants list is empty, waiting for chat:participants');
            return prev;
          }
          
          // Only update socketIds for existing participants
          const updated = prev.map(p => {
            if (p.role === 'student' && socketIdMap.has(p.name) && !p.socketId) {
              console.log(`Adding socketId for ${p.name}:`, socketIdMap.get(p.name));
              return { ...p, socketId: socketIdMap.get(p.name) };
            }
            return p;
          });
          
          // Only return updated if something actually changed
          const hasChanges = updated.some((p, i) => p.socketId !== prev[i]?.socketId);
          if (hasChanges) {
            console.log('handleStudentsList - Updated participants with socketIds:', updated);
            return updated;
          }
          
          console.log('No socketId changes, keeping existing list');
          return prev;
        });
      }
    };

    socket.on('chat:history', handleChatHistory);
    socket.on('students:list', handleStudentsList);

    return () => {
      socket.off('chat:history', handleChatHistory);
      socket.off('students:list', handleStudentsList);
    };
  }, [socket, isOpen, role]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && activeTab === 'chat' && chatInputRef.current) {
      chatInputRef.current.focus();
    }
  }, [isOpen, activeTab]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) {
      console.warn('Cannot send empty message');
      return;
    }

    if (!socket) {
      console.error('Cannot send message: socket not available');
      alert('Not connected to server. Please refresh the page.');
      return;
    }

    if (!socket.connected) {
      console.error('Cannot send message: socket not connected');
      alert('Connection lost. Please refresh the page.');
      return;
    }

    const messageData = {
      sender: userName,
      message: newMessage.trim(),
      role: role,
      timestamp: Date.now(),
    };

    console.log('Sending message:', messageData);

    // Send to server first
    try {
      socket.emit('chat:sendMessage', messageData);
      console.log('Message emitted successfully to server');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
      return;
    }

    // Optimistically add message to local state (so sender sees it immediately)
    // The server will broadcast it back, but our duplicate detection will handle it
    setMessages((prev) => {
      // Check if message already exists
      const exists = prev.some(
        msg => msg.sender === messageData.sender && 
               msg.message === messageData.message && 
               Math.abs(msg.timestamp - messageData.timestamp) < 1000
      );
      if (!exists) {
        return [...prev, messageData];
      }
      return prev;
    });
    
    setNewMessage('');
    
    // Scroll to bottom after sending
    setTimeout(() => {
      scrollToBottom();
    }, 100);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  if (!isOpen) return null;

  const isConnected = socket && socket.connected;

  return (
    <div className="chat-popup-overlay" onClick={onClose}>
      <div className="chat-popup" onClick={(e) => e.stopPropagation()}>
        <div className="chat-header">
          <div className="chat-tabs">
            <button
              className={`chat-tab ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              Chat
            </button>
            <button
              className={`chat-tab ${activeTab === 'participants' ? 'active' : ''}`}
              onClick={() => setActiveTab('participants')}
            >
              Participants
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {!isConnected && (
              <span style={{ fontSize: '0.75rem', color: '#ff4757' }}>
                Not Connected
              </span>
            )}
            <button className="chat-close-btn" onClick={onClose}>
              ×
            </button>
          </div>
        </div>

        <div className="chat-content">
          {activeTab === 'chat' ? (
            <>
              <div className="chat-messages">
                {messages.length === 0 ? (
                  <div className="no-messages">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isOwnMessage = msg.sender === userName;
                    return (
                      <div
                        key={index}
                        className={`message-wrapper ${isOwnMessage ? 'own-message' : ''}`}
                      >
                        <div className="message-sender">{msg.sender}</div>
                        <div className={`message-bubble ${isOwnMessage ? 'own' : 'other'}`}>
                          <div className="message-text">{msg.message}</div>
                          <div className="message-time">{formatTime(msg.timestamp)}</div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
              <form className="chat-input-form" onSubmit={handleSendMessage}>
                <input
                  ref={chatInputRef}
                  type="text"
                  className="chat-input"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" className="chat-send-btn" disabled={!newMessage.trim()}>
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="participants-list">
              <div className="participants-header">
                <span className="participants-label">Name</span>
                {role === 'teacher' && <span className="participants-label">Action</span>}
              </div>
              <div className="participants-items">
                {participants.length === 0 ? (
                  <div className="no-participants">
                    <p>No participants yet</p>
                  </div>
                ) : (
                  participants.map((participant, index) => (
                    <div key={index} className="participant-item">
                      <span className="participant-name">{participant.name}</span>
                      <div className="participant-actions">
                        {participant.role && (
                          <span className={`participant-role ${participant.role}`}>
                            {participant.role === 'teacher' ? '👨‍🏫 Teacher' : '👨‍🎓 Student'}
                          </span>
                        )}
                        {role === 'teacher' && participant.role === 'student' && participant.socketId && (
                          <button
                            className="kick-out-btn"
                            onClick={() => {
                              if (socket && socket.connected) {
                                socket.emit('teacher:removeStudent', {
                                  studentSocketId: participant.socketId
                                });
                              }
                            }}
                          >
                            Kick out
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatPopup;

