# Quick Start Guide

## Setup in 5 Minutes

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Configure Environment
```bash
# In backend folder, create .env file
echo GEMINI_API_KEY=your_api_key_here > .env
echo PORT=5000 >> .env
```

Get your API key from: https://aistudio.google.com/app/apikey

### Step 3: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### Step 4: Start the Application

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```
Server runs on http://localhost:5000

**Terminal 2 (Frontend):**
```bash
cd frontend
npm start
```
App opens at http://localhost:3000

### Step 5: Test It!

1. Open http://localhost:3000 in your browser
2. Paste the sample transcript from `sample-transcript.txt`
3. Click "Analyze Transcript"
4. See the magic happen! ✨

## Troubleshooting

**"Cannot find module" error?**
- Run `npm install` in both backend and frontend folders

**"Invalid API key" error?**
- Check your `.env` file in the backend folder
- Verify your Google Gemini API key is correct
- Get a new key at https://aistudio.google.com/app/apikey

**Port already in use?**
- Change PORT in backend/.env to 5001 (or any available port)
- Update the proxy in frontend/package.json to match

**Frontend can't connect to backend?**
- Ensure backend is running (check Terminal 1)
- Verify it shows "Server is running on port 5000"

## What You Get

✅ Modern, beautiful UI with animations  
✅ AI-powered transcript analysis  
✅ Meeting summaries  
✅ Key discussion points  
✅ Action items with owners & deadlines  
✅ Priority classifications  
✅ Important notes & concerns  

## Next Steps

- Customize the UI colors in `frontend/src/App.css`
- Modify the AI prompt in `backend/server.js`
- Add more features like PDF export, email notifications, etc.

Enjoy! 🚀
