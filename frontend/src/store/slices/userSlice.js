import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  role: null, // 'teacher' or 'student'
  name: null,
  socketId: null,
  hasAnswered: false,
  answer: null,
  students: [], // For teacher view
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setRole: (state, action) => {
      state.role = action.payload;
    },
    setName: (state, action) => {
      state.name = action.payload;
    },
    setSocketId: (state, action) => {
      state.socketId = action.payload;
    },
    setHasAnswered: (state, action) => {
      state.hasAnswered = action.payload;
    },
    setAnswer: (state, action) => {
      state.answer = action.payload;
    },
    setStudents: (state, action) => {
      state.students = action.payload;
    },
    resetUser: (state) => {
      state.role = null;
      state.name = null;
      state.socketId = null;
      state.hasAnswered = false;
      state.answer = null;
      state.students = [];
    },
  },
});

export const {
  setRole,
  setName,
  setSocketId,
  setHasAnswered,
  setAnswer,
  setStudents,
  resetUser,
} = userSlice.actions;

export default userSlice.reducer;

