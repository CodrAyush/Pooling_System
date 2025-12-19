import React from 'react';
import { Routes, Route } from 'react-router-dom';
import TeacherView from './components/TeacherView';
import StudentView from './components/StudentView';
import Home from './components/Home';
import PastPollsPage from './components/teacher/PastPollsPage';
import './App.css';

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/teacher" element={<TeacherView />} />
        <Route path="/teacher/past-polls" element={<PastPollsPage />} />
        <Route path="/student" element={<StudentView />} />
      </Routes>
    </div>
  );
}

export default App;

