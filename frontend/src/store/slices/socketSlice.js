import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  connected: false,
  socket: null,
};

const socketSlice = createSlice({
  name: 'socket',
  initialState,
  reducers: {
    setSocket: (state, action) => {
      state.socket = action.payload;
      state.connected = action.payload?.connected || false;
    },
    setConnected: (state, action) => {
      state.connected = action.payload;
    },
  },
});

export const { setSocket, setConnected } = socketSlice.actions;

export default socketSlice.reducer;

