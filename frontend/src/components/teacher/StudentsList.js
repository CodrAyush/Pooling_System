import React from 'react';
import { useSelector } from 'react-redux';
import './StudentsList.css';

function StudentsList({ students, onRemoveStudent }) {
  const { socket } = useSelector((state) => state.socket);

  const handleRemoveStudent = (studentSocketId) => {
    if (window.confirm('Are you sure you want to remove this student?')) {
      socket.emit('teacher:removeStudent', { studentSocketId });
      if (onRemoveStudent) {
        setTimeout(onRemoveStudent, 500);
      }
    }
  };

  return (
    <div className="students-list">
      <h2>Students ({students.length})</h2>
      {students.length === 0 ? (
        <div className="no-students">
          <p>No students connected yet</p>
        </div>
      ) : (
        <div className="students-container">
          {students.map((student) => (
            <div key={student.socketId} className="student-item">
              <div className="student-info">
                <span className="student-name">{student.name}</span>
                <span className={`student-status ${student.hasAnswered ? 'answered' : 'pending'}`}>
                  {student.hasAnswered ? '✓ Answered' : '⏳ Pending'}
                </span>
              </div>
              <button
                className="remove-student-btn"
                onClick={() => handleRemoveStudent(student.socketId)}
                title="Remove student"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StudentsList;

