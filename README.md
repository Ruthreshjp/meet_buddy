# AI Meeting Notes & Action Item Generator

A modern MERN stack application that uses Google Gemini AI to transform meeting transcripts into structured insights, including summaries, key points, action items, and important notes.

## Features

- 🤖 **AI-Powered Analysis**: Uses Google Gemini 1.5 Pro for intelligent transcript processing
- 📝 **Dual Input Methods**: Paste text directly or upload .txt files
- ✨ **Modern UI**: Clean, professional interface with animations and responsive design
- 📊 **Structured Results**: 
  - Meeting Summary
  - Key Discussion Points
  - Action Items (with task, owner, deadline, priority)
  - Important Notes
- 🎨 **Beautiful Design**: Gradient backgrounds, soft shadows, and smooth animations
- ⚡ **Fast & Responsive**: Real-time processing with loading indicators

## Tech Stack

### Frontend
- React.js 18
- Axios for API calls
- Modern CSS with animations
- Responsive design

### Backend
- Node.js
- Express.js
- Google Gemini AI API
- Multer for file uploads
- CORS enabled

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Google Gemini API key (get one at https://aistudio.google.com/app/apikey)

## Installation

### 1. Clone or Download the Project

```bash
cd Meethub
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Google Gemini API key:

```
GEMINI_API_KEY=your_api_key_here
PORT=5000
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

## Running the Application

### Start the Backend Server

```bash
cd backend
npm run dev
```

The backend will run on `http://localhost:5000`

### Start the Frontend

Open a new terminal:

```bash
cd frontend
npm start
```

The frontend will automatically open at `http://localhost:3000`

## Usage

1. **Choose Input Method**:
   - Click "Paste Text" to manually paste your transcript
   - Click "Upload File" to upload a .txt file

2. **Enter Transcript**:
   - Paste your meeting transcript in the text area, OR
   - Upload a .txt file containing the transcript

3. **Analyze**:
   - Click the "Analyze Transcript" button
   - Wait for the AI to process (usually takes 5-15 seconds)

4. **View Results**:
   - Meeting Summary: Concise overview of the discussion
   - Key Discussion Points: Important topics covered
   - Action Items: Tasks with owners, deadlines, and priorities
   - Important Notes: Critical remarks, risks, or concerns

5. **Reset**:
   - Click "Reset" to analyze another transcript

## Sample Transcript

Try this sample meeting transcript:

```
Team: Good morning everyone. Let's start our sprint planning meeting.

Sarah: I've reviewed the designs for the new dashboard. We need to implement three main components: the analytics widget, user profile section, and notification center.

Mike: I can take the analytics widget. But I'll need access to the API documentation by tomorrow.

Sarah: I'll send that to you by end of day today. The deadline for the analytics widget is Friday.

Team: What about the user profile section?

Jessica: I'll work on that. It's lower priority, so I'm targeting completion by next Tuesday.

Mike: We should also discuss the database migration. It's blocking some of our work.

Sarah: You're right. That's critical. Tom, can you handle the database migration by Wednesday? This is high priority.

Tom: Yes, I can do that. I'll also need to coordinate with the DevOps team.

Sarah: Perfect. One more thing - we identified a security vulnerability in the authentication module last week. This needs immediate attention.

Mike: I'll investigate that today and report back tomorrow. High priority for sure.

Team: Great. Let's reconvene on Thursday to check progress on all items.
```

## Project Structure

```
Meethub/
├── backend/
│   ├── server.js          # Express server with Claude integration
│   ├── package.json       # Backend dependencies
│   ├── .env.example       # Environment variables template
│   └── .gitignore
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── App.css        # Styles
│   │   ├── index.js       # React entry point
│   │   └── index.css      # Global styles
│   ├── package.json       # Frontend dependencies
│   └── .gitignore
└── README.md
```

## API Endpoints

### POST /analyze-transcript

Analyzes a meeting transcript using Google Gemini AI.

**Request Body** (multipart/form-data or JSON):
- `transcript` (string): The meeting transcript text
- OR `file` (file): A .txt file containing the transcript

**Response**:
```json
{
  "success": true,
  "data": {
    "summary": "Meeting summary text...",
    "keypoints": ["Point 1", "Point 2", ...],
    "actionItems": [
      {
        "task": "Task description",
        "owner": "Person name",
        "deadline": "Date",
        "priority": "High/Medium/Low"
      }
    ],
    "importantNotes": ["Note 1", "Note 2", ...]
  }
}
```

### GET /health

Health check endpoint.

**Response**:
```json
{
  "status": "ok",
  "message": "Server is running"
}
```

## Features in Detail

### AI Processing
- Ignores greetings, small talk, and filler conversations
- Extracts meaningful insights from meeting discussions
- Identifies action items with context
- Prioritizes tasks automatically
- Detects important notes and concerns

### UI/UX Features
- Smooth animations on load and interactions
- Loading spinner during processing
- Error handling with user-friendly messages
- Responsive design for mobile and desktop
- Toggle between text input and file upload
- Beautiful gradient background
- Card-based results layout
- Priority badges for action items

## Troubleshooting

### Backend won't start
- Ensure `.env` file exists with valid `GEMINI_API_KEY`
- Check if port 5000 is available
- Run `npm install` again

### Frontend can't connect to backend
- Ensure backend is running on port 5000
- Check console for CORS errors
- Verify proxy setting in frontend package.json

### Gemini API errors
- Verify your API key is valid
- Check your Google Cloud account has API access enabled
- Ensure you're not hitting rate limits

## Environment Variables

### Backend (.env)

| Variable | Description | Required |
|----------|-------------|----------|
| GEMINI_API_KEY | Your Google Gemini API key | Yes |
| PORT | Backend server port | No (default: 5000) |

## License

This project is open source and available under the MIT License.

## Credits

- Built with React.js and Node.js
- Powered by Google Gemini 1.5 Pro
- UI inspired by modern design principles

## Support

For issues or questions, please check:
1. Ensure all dependencies are installed
2. Verify environment variables are set correctly
3. Check that both frontend and backend are running
4. Review console logs for error messages

---

**Happy Meeting Analysis! 🎉**
