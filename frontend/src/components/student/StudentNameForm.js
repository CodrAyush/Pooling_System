import React, { useState } from 'react';
import logo from '../../assets/logo.svg';
import './StudentNameForm.css';

function StudentNameForm({ onSubmit }) {
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name.trim());
    }
  };

  return (
    <div className="student-name-form-wrapper" style={{width: '100%', minHeight: '100vh', position: 'relative', background: 'white', overflow: 'auto'}}>
      {/* Badge */}
      <div style={{
        width: 134, 
        height: 31, 
        paddingLeft: 9, 
        paddingRight: 9, 
        left: '50%',
        transform: 'translateX(-50%)',
        top: 253, 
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

      {/* Description Text */}
      <div style={{
        width: 762, 
        height: 69, 
        left: '50%',
        transform: 'translateX(-50%)',
        top: 372, 
        position: 'absolute', 
        textAlign: 'center'
      }}>
        <span style={{color: '#5C5B5B', fontSize: 19, fontFamily: 'Sora', fontWeight: 400, lineHeight: '25px', wordWrap: 'break-word'}}>
          If you're a student, you'll be able to{' '}
        </span>
        <span style={{color: 'black', fontSize: 19, fontFamily: 'Sora', fontWeight: 600, lineHeight: '25px', wordWrap: 'break-word'}}>
          submit your answers
        </span>
        <span style={{color: '#5C5B5B', fontSize: 19, fontFamily: 'Sora', fontWeight: 400, lineHeight: '25px', wordWrap: 'break-word'}}>
          , participate in live polls, and see how your responses compare with your classmates
        </span>
      </div>

      {/* Name Input Section */}
      <div style={{
        width: 507, 
        left: '50%',
        transform: 'translateX(-50%)',
        top: 472, 
        position: 'absolute', 
        flexDirection: 'column', 
        justifyContent: 'flex-start', 
        alignItems: 'flex-start', 
        gap: 12, 
        display: 'inline-flex'
      }}>
        <div style={{alignSelf: 'stretch', color: 'black', fontSize: 18, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word'}}>
          Enter your Name
        </div>
        <div style={{position: 'relative', width: 507, height: 60}}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            required
            autoFocus
            maxLength={50}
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

      {/* Header Section */}
      <div style={{
        width: 981, 
        left: '50%',
        transform: 'translateX(-50%)',
        top: 310, 
        position: 'absolute', 
        flexDirection: 'column', 
        justifyContent: 'flex-start', 
        alignItems: 'center', 
        gap: 69, 
        display: 'inline-flex'
      }}>
        <div style={{flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 26, display: 'flex'}}>
          <div style={{width: 737, flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', gap: 5, display: 'flex'}}>
            <div style={{alignSelf: 'stretch', textAlign: 'center'}}>
              <span style={{color: 'black', fontSize: 40, fontFamily: 'Sora', fontWeight: 400, wordWrap: 'break-word'}}>Let's </span>
              <span style={{color: 'black', fontSize: 40, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>Get Started</span>
            </div>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <button
        onClick={handleSubmit}
        disabled={!name.trim()}
        style={{
          width: 233.93, 
          height: 57.58, 
          paddingLeft: 70, 
          paddingRight: 70, 
          paddingTop: 17, 
          paddingBottom: 17, 
          left: '50%',
          transform: 'translateX(-50%)',
          top: 613, 
          position: 'absolute', 
          background: !name.trim() 
            ? 'linear-gradient(159deg, #CCCCCC 0%, #999999 100%)' 
            : 'linear-gradient(159deg, #8F64E1 0%, #1D68BD 100%)', 
          borderRadius: 34, 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: 10, 
          display: 'inline-flex',
          border: 'none',
          cursor: !name.trim() ? 'not-allowed' : 'pointer',
          transition: 'transform 0.2s, box-shadow 0.2s'
        }}
        onMouseEnter={(e) => {
          if (name.trim()) {
            e.currentTarget.style.transform = 'translateX(-50%) translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 5px 15px rgba(143, 100, 225, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateX(-50%) translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        <div style={{color: 'white', fontSize: 18, fontFamily: 'Sora', fontWeight: 600, wordWrap: 'break-word'}}>
          Continue
        </div>
      </button>
    </div>
  );
}

export default StudentNameForm;
