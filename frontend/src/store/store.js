import { configureStore } from '@reduxjs/toolkit';
import pollReducer from './slices/pollSlice';
import socketReducer from './slices/socketSlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
  reducer: {
    poll: pollReducer,
    socket: socketReducer,
    user: userReducer,
  },
});

