# 🚀 Quick Setup Guide

## Backend Setup (5 minutes)

1. **Navigate to backend folder:**

```bash
cd backend
```

2. **Install dependencies:**

```bash
npm install
```

3. **Start the server:**

```bash
npm run dev
```

The backend will run on `http://localhost:3001` with these endpoints:

- `POST /api/chat` - Process chat messages
- `GET /api/persons` - Get person list
- `POST /api/send-email` - Send manual emails

## Frontend Setup

1. **In a new terminal, navigate to project root:**

```bash
cd ..  # if you're in backend folder
```

2. **Start the frontend:**

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 🎯 Testing the System

### 1. Chat Interface

- Go to "Chat Interface" tab
- Try these messages:
  - `"Add John Doe, email: john@example.com, age: 30"`
  - `"Add Jane Smith, email: jane@example.com, phone: +1234567890"`
  - `"Add Mike Johnson, email: mike@test.com, age: 28, phone: +9876543210"`

### 2. Person Database

- Go to "Person Database" tab
- See all added persons
- Click "Send Email" button to manually send emails
- Use "Refresh" to reload data

## 📧 Manual Email Feature

✅ **Added!** The PersonList now includes:

- "Send Email" button for each person
- Loading state while sending
- Success/error feedback
- Backend endpoint for manual email sending

## 🔧 What's Included

### Frontend Features:

- ✅ Chat interface for adding persons
- ✅ Person database table view
- ✅ Manual email sending buttons
- ✅ Real-time updates
- ✅ Error handling
- ✅ Loading states
- ✅ Responsive design

### Backend Features:

- ✅ Simple NLP parsing
- ✅ In-memory data storage
- ✅ Chat message processing
- ✅ Person list API
- ✅ Manual email sending
- ✅ CORS enabled
- ✅ Error handling

## 🎨 UI Sufficiency

**Yes, this UI is sufficient for the requirements!** It includes:

1. **Chat Interface** ✅

   - Natural language input
   - Message history
   - Backend communication

2. **Person Database** ✅

   - Table view of all persons
   - Manual email sending
   - Refresh functionality

3. **Admin Features** ✅
   - Add persons via chat
   - View all persons
   - Send emails manually
   - Real-time updates

## 🚀 Next Steps

1. **Replace in-memory storage** with a real database (MongoDB/PostgreSQL)
2. **Add proper email service** (Nodemailer, SendGrid, etc.)
3. **Implement RAG model** for better NLP processing
4. **Add authentication** for admin access
5. **Schedule daily emails** using cron jobs

## 🐛 Troubleshooting

- **CORS errors**: Make sure backend is running on port 3001
- **API errors**: Check browser console for details
- **Port conflicts**: Change ports in `server.js` and `api.js`

The system is now fully functional for testing and development! 🎉
