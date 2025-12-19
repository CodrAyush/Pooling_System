# Quick Start Guide

## Local Development Setup

### Step 1: Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Start Backend Server

```bash
cd backend
npm start
```

The backend will run on `http://localhost:5000`

### Step 3: Start Frontend Development Server

Open a new terminal:

```bash
cd frontend
npm start
```

The frontend will automatically open in your browser at `http://localhost:3000`

### Step 4: Test the Application

1. **Open the application** in your browser
2. **Open a new tab/window** and navigate to the same URL
3. **In the first tab**: Click "Teacher" to access the teacher dashboard
4. **In the second tab**: Click "Student" and enter a name
5. **As Teacher**: Create a new poll with a question and options
6. **As Student**: Answer the poll and see live results

## Testing Multiple Students

To test with multiple students:
1. Open multiple browser tabs/windows
2. Navigate to the application in each tab
3. Select "Student" in each tab and enter different names
4. As a teacher, create a poll and watch all students answer in real-time

## Deployment

### Frontend (Vercel)

1. Install Vercel CLI: `npm i -g vercel`
2. Navigate to frontend: `cd frontend`
3. Run: `vercel`
4. Set environment variable: `REACT_APP_SOCKET_URL` = your backend URL

### Backend (Railway)

1. Create account at railway.app
2. New Project → Deploy from GitHub
3. Select repository and set root directory to `backend`
4. Set environment variable: `FRONTEND_URL` = your frontend URL
5. Deploy

## Troubleshooting

### Connection Issues
- Ensure backend is running before starting frontend
- Check that ports 3000 and 5000 are not in use
- Verify environment variables are set correctly

### Socket.io Connection Errors
- Check CORS settings in backend/server.js
- Ensure FRONTEND_URL matches your frontend URL
- Check browser console for connection errors

### Poll Not Appearing
- Refresh the student page
- Check that teacher has created a poll
- Verify socket connection status (green dot = connected)

