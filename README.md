# Live Polling System

A real-time polling system built with React, Redux, Express.js, and Socket.io. This application allows teachers to create polls and students to answer them in real-time.

## Features

### Teacher Features
- Create new polls with custom questions and options
- Set correct answer for each question during poll creation
- View live polling results as students answer
- See percentages and correct answer when poll ends or all students answer
- Configurable time limit for polls (30, 60, 90, 120, 180, or 300 seconds)
- View list of connected students in chat participants tab
- Remove students from the session (kick out functionality)
- Real-time chat with students
- View past poll results history
- Validation: Can only create a new poll if no question is active or all students have answered

### Student Features
- Enter name on first visit (stored in sessionStorage, cleared when tab closes)
- Submit answers once a question is asked
- View live polling results after submission
- See if their answer was correct or wrong
- Timer (configurable by teacher) with visual countdown
- Real-time updates of poll results
- Real-time chat with teacher and other students
- "Kicked out" message if removed by teacher

## Technology Stack

- **Frontend**: React 18, Redux Toolkit, React Router, Socket.io Client
- **Backend**: Node.js, Express.js, Socket.io
- **Real-time Communication**: WebSockets via Socket.io

## Project Structure

```
assignment_11/
├── backend/
│   ├── server.js          # Express + Socket.io server
│   ├── package.json
│   └── .gitignore
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── store/         # Redux store and slices
│   │   ├── services/      # Socket service
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd assignment_11
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Running Locally

1. **Start the backend server**
   ```bash
   cd backend
   npm start
   # or for development with auto-reload
   npm run dev
   ```
   The backend will run on `http://localhost:5000`

2. **Start the frontend development server**
   ```bash
   cd frontend
   npm start
   ```
   The frontend will run on `http://localhost:3000`

3. **Access the application**
   - Open `http://localhost:3000` in your browser
   - Choose "Teacher" or "Student" role
   - For testing, open multiple tabs/windows to simulate multiple students

## Environment Variables

### Backend
Create a `.env` file in the `backend` directory:
```
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### Frontend
Create a `.env` file in the `frontend` directory:
```
REACT_APP_SOCKET_URL=http://localhost:5000
```

For production, update these URLs to your deployed backend URL.

## Deployment

### Frontend Deployment (Vercel/Netlify)

1. **Build the frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy to Vercel**
   - Install Vercel CLI: `npm i -g vercel`
   - Navigate to frontend directory: `cd frontend`
   - Run: `vercel`
   - Set environment variable: `REACT_APP_SOCKET_URL` to your backend URL

3. **Deploy to Netlify**
   - Build command: `npm run build`
   - Publish directory: `build`
   - Add environment variable: `REACT_APP_SOCKET_URL` to your backend URL

### Backend Deployment (Railway/Render)

1. **Railway**
   - Connect your GitHub repository
   - Select the `backend` folder as the root
   - Set environment variables:
     - `PORT` (auto-set by Railway)
     - `FRONTEND_URL` (your frontend URL)
   - Deploy

2. **Render**
   - Create a new Web Service
   - Connect your repository
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
   - Set environment variables:
     - `FRONTEND_URL` (your frontend URL)

## Usage

### As a Teacher

1. Navigate to the application and select "Teacher"
2. Create a new poll by entering:
   - A question (max 100 characters)
   - At least 2 options (up to 6)
   - Time limit in seconds (30, 60, 90, 120, 180, or 300)
   - Mark the correct answer for each option (Yes/No)
3. View live results as students answer
4. See percentages and correct answer when poll ends or all students answer
5. Click "View Poll History" button (appears when poll ends) to see past polls
6. Use the chat button (bottom right) to:
   - Chat with students in real-time
   - View participants list
   - Kick out students if needed
7. Wait for all students to answer or for the timer to expire before creating a new poll

### As a Student

1. Navigate to the application and select "Student"
2. Enter your name (cleared when tab closes for fresh start)
3. Wait for the teacher to create a poll (loading screen shown)
4. When a poll appears:
   - Select an option
   - Submit your answer (timer countdown visible)
5. View results after submission:
   - See if your answer was correct or wrong
   - View percentages for all options
   - See which option was the correct answer
6. Use the chat button (bottom right) to chat with teacher and other students

## Features Implementation

- ✅ Real-time polling with Socket.io
- ✅ Teacher can create polls with validation
- ✅ Set correct answer for each question
- ✅ Students can answer polls
- ✅ Live results updates with percentages
- ✅ Timer (configurable: 30-300 seconds)
- ✅ Student name persistence (sessionStorage)
- ✅ Teacher can remove students (kick out)
- ✅ Real-time chat between teacher and students
- ✅ Chat participants list with kick out functionality
- ✅ Teacher can view past poll results history
- ✅ Correct/Wrong answer indicators for students
- ✅ Responsive UI design matching Figma specifications
- ✅ Redux for state management
- ✅ Beautiful UI with gradients and modern design
- ✅ Logo integration

## Additional Features

- **Chat System**: Real-time chat popup with "Chat" and "Participants" tabs
- **Past Polls**: Full history page showing all completed polls with results
- **Correct Answer System**: Teachers can mark correct answers, students see feedback
- **Kick Out Feature**: Teachers can remove students from participants list in real-time
- **UI/UX**: Fully designed to match Figma specifications with proper alignment and styling

## License

This project is created for assignment purposes.

