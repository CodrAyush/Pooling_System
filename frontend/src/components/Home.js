import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.svg';
import './Home.css';

function Home() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('student');

  const handleContinue = () => {
    if (selectedRole === 'student') {
      navigate('/student');
    } else {
      navigate('/teacher');
    }
  };

  return (
    <div style={{width: '100%', minHeight: '100vh', position: 'relative', background: 'white', overflow: 'hidden'}}>
      {/* Welcome Section */}
      <div style={{width: '981px', left: '243.47px', top: '252px', position: 'absolute', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 69, display: 'inline-flex'}}>
        <div style={{flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 26, display: 'flex'}}>
          <div style={{width: '737px', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 5, display: 'flex'}}>
            <div style={{alignSelf: 'stretch', textAlign: 'center'}}>
              <span style={{color: 'black', fontSize: 40, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word'}}>Welcome to the </span>
              <span style={{color: 'black', fontSize: 40, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>Live Polling System</span>
            </div>
            <div style={{alignSelf: 'stretch', textAlign: 'center', color: 'rgba(0, 0, 0, 0.50)', fontSize: 19, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word'}}>
              Please select the role that best describes you to begin using the live polling system
            </div>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <button 
        onClick={handleContinue}
        style={{
          width: '233.93px', 
          height: '57.58px', 
          paddingLeft: 70, 
          paddingRight: 70, 
          paddingTop: 17, 
          paddingBottom: 17, 
          left: '633px', 
          top: '598px', 
          position: 'absolute', 
          background: 'linear-gradient(159deg, #8F64E1 0%, #1D68BD 100%)', 
          borderRadius: 34, 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: 10, 
          display: 'inline-flex',
          border: 'none',
          cursor: 'pointer',
          color: 'white',
          fontSize: 18,
          fontFamily: 'Sora',
          fontWeight: 600,
          wordWrap: 'break-word',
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
        Continue
      </button>

      {/* Badge */}
      <div style={{
        width: 134, 
        height: 31, 
        paddingLeft: 9, 
        paddingRight: 9, 
        left: '656.47px', 
        top: '195px', 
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

      {/* Student Card */}
      <div 
        onClick={() => setSelectedRole('student')}
        style={{
          width: 387, 
          height: 143, 
          paddingTop: 15, 
          paddingBottom: 15, 
          paddingLeft: 25, 
          paddingRight: 17, 
          left: '346.47px', 
          top: '405px', 
          position: 'absolute', 
          overflow: 'hidden', 
          borderRadius: 10, 
          outline: selectedRole === 'student' ? '3px #7765DA solid' : '1px #D9D9D9 solid', 
          outlineOffset: '-3px', 
          flexDirection: 'column', 
          justifyContent: 'center', 
          alignItems: 'flex-start', 
          gap: 17, 
          display: 'inline-flex',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          background: 'white'
        }}
      >
        <div style={{flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 9, display: 'flex'}}>
          <div style={{justifyContent: 'center', alignItems: 'flex-end', gap: 11, display: 'inline-flex'}}>
            <div style={{color: 'black', fontSize: 23, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>
              I'm a Student
            </div>
          </div>
        </div>
        <div style={{width: 385, height: 44, color: '#454545', fontSize: 16, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word'}}>
          Lorem Ipsum is simply dummy text of the printing and typesetting industry
        </div>
      </div>

      {/* Teacher Card */}
      <div 
        onClick={() => setSelectedRole('teacher')}
        style={{
          width: 387, 
          height: 143, 
          paddingTop: 15, 
          paddingBottom: 15, 
          paddingLeft: 25, 
          paddingRight: 17, 
          left: '765.47px', 
          top: '405px', 
          position: 'absolute', 
          overflow: 'hidden', 
          borderRadius: 10, 
          outline: selectedRole === 'teacher' ? '3px #7765DA solid' : '1px #D9D9D9 solid', 
          outlineOffset: '-3px', 
          flexDirection: 'column', 
          justifyContent: 'center', 
          alignItems: 'flex-start', 
          gap: 17, 
          display: 'inline-flex',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          background: 'white'
        }}
      >
        <div style={{flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: 9, display: 'flex'}}>
          <div style={{justifyContent: 'center', alignItems: 'flex-end', gap: 11, display: 'inline-flex'}}>
            <div style={{color: 'black', fontSize: 23, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>
              I'm a Teacher
            </div>
          </div>
        </div>
        <div style={{width: 326, height: 44, color: '#454545', fontSize: 16, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word'}}>
          Submit answers and view live poll results in real-time.
        </div>
      </div>
    </div>
  );
}

export default Home;

