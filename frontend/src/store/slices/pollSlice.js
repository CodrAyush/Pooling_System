import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentPoll: null,
  results: {},
  totalAnswers: 0,
  canCreateNew: true,
  timeRemaining: 0,
  pollStatus: 'idle', // idle, active, ended
  pastPolls: [],
};

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    setPoll: (state, action) => {
      state.currentPoll = action.payload;
      state.pollStatus = action.payload?.status || 'idle';
      if (action.payload) {
        state.results = action.payload.results || {};
      }
    },
    updateResults: (state, action) => {
      state.results = action.payload.results;
      state.totalAnswers = action.payload.totalAnswers || 0;
    },
    setCanCreateNew: (state, action) => {
      state.canCreateNew = action.payload;
    },
    setTimeRemaining: (state, action) => {
      state.timeRemaining = action.payload;
    },
    setPollStatus: (state, action) => {
      state.pollStatus = action.payload;
    },
    resetPoll: (state) => {
      state.currentPoll = null;
      state.results = {};
      state.totalAnswers = 0;
      state.canCreateNew = true;
      state.timeRemaining = 0;
      state.pollStatus = 'idle';
    },
    setPastPolls: (state, action) => {
      state.pastPolls = action.payload;
    },
  },
});

export const {
  setPoll,
  updateResults,
  setCanCreateNew,
  setTimeRemaining,
  setPollStatus,
  resetPoll,
  setPastPolls,
} = pollSlice.actions;

export default pollSlice.reducer;

