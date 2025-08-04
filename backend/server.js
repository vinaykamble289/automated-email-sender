const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const app = express();
const PORT = 3001;

// Python Flask app URL
const PYTHON_APP_URL = 'http://localhost:5000';

// MongoDB connection
const MONGODB_URI = 'mongodb+srv://root:root@projectpro.ts07syk.mongodb.net/';
const DB_NAME = 'task';
const COLLECTION_NAME = 'personInfo';

// File-based storage
const DATA_FILE = path.join(__dirname, 'persons.json');

let db;
let collection;
let useDatabase = false;
let useFileStorage = false;
let persons = []; // Fallback in-memory storage

// Load data from file
async function loadFromFile() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    persons = JSON.parse(data);
    console.log(`📁 Loaded ${persons.length} persons from file storage`);
  } catch (error) {
    console.log('📁 No existing data file found, starting with empty storage');
    persons = [];
  }
}

// Save data to file
async function saveToFile() {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(persons, null, 2));
    console.log('💾 Data saved to file successfully');
  } catch (error) {
    console.error('❌ Error saving to file:', error);
  }
}

// Connect to MongoDB
async function connectToDatabase() {
  try {
    console.log('🔌 Attempting to connect to MongoDB...');
    console.log(`📍 MongoDB URI: ${MONGODB_URI}`);
    
    const client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // Increased to 10 seconds
      connectTimeoutMS: 15000,
      socketTimeoutMS: 15000,
    });
    
    await client.connect();
    console.log('✅ Connected to MongoDB successfully!');
    
    db = client.db(DB_NAME);
    collection = db.collection(COLLECTION_NAME);
    useDatabase = true;
    
    // Test the connection by creating an index
    await collection.createIndex({ email: 1 }, { unique: true });
    console.log('✅ Email index created successfully');
    
    // Create additional indexes for better performance
    await collection.createIndex({ name: 1 });
    await collection.createIndex({ phone: 1 });
    await collection.createIndex({ age: 1 });
    await collection.createIndex({ job: 1 });
    console.log('✅ Additional indexes created successfully');
    
    // Test insert to verify connection
    const testDoc = { test: true, timestamp: new Date() };
    await collection.insertOne(testDoc);
    await collection.deleteOne(testDoc);
    console.log('✅ Database write/read test successful');
    
    console.log(`📊 Using database: ${DB_NAME}, collection: ${COLLECTION_NAME}`);
    console.log('🚀 MongoDB is ready for data storage!');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.error('🔍 Error details:', error);
    console.log('⚠️  MongoDB not available, using file-based storage');
    
    // Use file-based storage as fallback
    useFileStorage = true;
    await loadFromFile();
    
    console.log('💾 Storage: File-based (persons.json)');
    console.log('📁 Data will be persisted to file storage');
  }
}

// Middleware
app.use(cors());
app.use(express.json());

// Simple NLP parser for demo purposes
function parsePersonInfo(message) {
  const person = {};
  
  // Extract name
  const nameMatch = message.match(/(?:name|add)\s+([^,]+)/i);
  if (nameMatch) person.name = nameMatch[1].trim();
  
  // Extract email
  const emailMatch = message.match(/email[:\s]+([^\s,]+@[^\s,]+)/i);
  if (emailMatch) person.email = emailMatch[1].trim();
  
  // Extract age
  const ageMatch = message.match(/age[:\s]+(\d+)/i);
  if (ageMatch) person.age = parseInt(ageMatch[1]);
  
  // Extract phone
  const phoneMatch = message.match(/phone[:\s]+([^,\s]+)/i);
  if (phoneMatch) person.phone = phoneMatch[1].trim();
  
  // Extract interests
  const interestsMatch = message.match(/interests?[:\s]+([^,]+)/i);
  if (interestsMatch) person.interests = interestsMatch[1].trim();
  
  return person;
}

// Enhanced parser for flexible natural language input
function parseFlexibleInput(message) {
  const person = {};
  
  console.log('🔍 Parsing message:', message);
  
  // Extract name (multiple patterns)
  const namePatterns = [
    /add\s+([a-zA-Z\s]+?)(?:\s|,|\.|who|is|and|his|her|email|age|working|job|hobbies|interests)/i,
    /name[:\s]+([a-zA-Z\s]+?)(?:\s|,|\.|who|is|and|his|her|email|age|working|job|hobbies|interests)/i,
    /([a-zA-Z]+\s+[a-zA-Z]+)(?:\s+who\s+is|\s+is\s+|\s+and\s+|\s+his\s+|\s+her\s+)/i,
  ];
  
  for (const pattern of namePatterns) {
    const match = message.match(pattern);
    if (match) {
      person.name = match[1].trim().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
      console.log('✅ Name found:', person.name);
      break;
    }
  }
  
  // Extract email (multiple patterns)
  const emailPatterns = [
    /[\w\.-]+@[\w\.-]+\.\w+/,
    /email[:\s]+([\w\.-]+@[\w\.-]+\.\w+)/i,
    /his email is[:\s]+([\w\.-]+@[\w\.-]+\.\w+)/i,
    /her email is[:\s]+([\w\.-]+@[\w\.-]+\.\w+)/i,
  ];
  
  for (const pattern of emailPatterns) {
    const match = message.match(pattern);
    if (match) {
      person.email = match[1] || match[0];
      console.log('✅ Email found:', person.email);
      break;
    }
  }
  
  // Extract age
  const agePatterns = [
    /(\d+)\s+years?\s+old/i,
    /age[:\s]+(\d+)/i,
    /who\s+is\s+(\d+)\s+years?\s+old/i,
  ];
  
  for (const pattern of agePatterns) {
    const match = message.match(pattern);
    if (match) {
      person.age = parseInt(match[1]);
      console.log('✅ Age found:', person.age);
      break;
    }
  }
  
  // Extract job/work (multiple patterns)
  const jobPatterns = [
    /working\s+as\s+([a-zA-Z\s]+?)(?:\s|,|\.|and|his|her|email|age)/i,
    /job[:\s]+([a-zA-Z\s]+?)(?:\s|,|\.|and|his|her|email|age)/i,
    /currently\s+working\s+as\s+([a-zA-Z\s]+?)(?:\s|,|\.|and|his|her|email|age)/i,
    /works?\s+as\s+([a-zA-Z\s]+?)(?:\s|,|\.|and|his|her|email|age)/i,
    /his\s+working\s+as\s+([a-zA-Z\s]+?)(?:\s|,|\.|and|his|her|email|age)/i,
    /her\s+working\s+as\s+([a-zA-Z\s]+?)(?:\s|,|\.|and|his|her|email|age)/i,
  ];
  
  for (const pattern of jobPatterns) {
    const match = message.match(pattern);
    if (match) {
      person.job = match[1].trim();
      console.log('✅ Job found:', person.job);
      break;
    }
  }
  
  // Extract interests/hobbies (multiple patterns)
  const interestsPatterns = [
    /hobbies?\s+are?\s+([^,\.]+?)(?:\s|,|\.|and|his|her|email|age|working|job)/i,
    /interests?\s+are?\s+([^,\.]+?)(?:\s|,|\.|and|his|her|email|age|working|job)/i,
    /likes?\s+([^,\.]+?)(?:\s|,|\.|and|his|her|email|age|working|job)/i,
    /passionate\s+about\s+([^,\.]+?)(?:\s|,|\.|and|his|her|email|age|working|job)/i,
    /into\s+([^,\.]+?)(?:\s|,|\.|and|his|her|email|age|working|job)/i,
    /his\s+hobbies?\s+are?\s+([^,\.]+?)(?:\s|,|\.|and|his|her|email|age|working|job)/i,
    /her\s+hobbies?\s+are?\s+([^,\.]+?)(?:\s|,|\.|and|his|her|email|age|working|job)/i,
  ];
  
  for (const pattern of interestsPatterns) {
    const match = message.match(pattern);
    if (match) {
      const interestsText = match[1].trim();
      // Split by common separators and clean up
      const interests = interestsText.split(/[,&]|\sand\s/).map(item => item.trim()).filter(item => item.length > 0);
      person.interests = interests.join(', ');
      console.log('✅ Interests found:', person.interests);
      break;
    }
  }
  
  // Extract phone number (multiple patterns)
  const phonePatterns = [
    /phone[:\s]+([+\d\s\-\(\)]+)/i,
    /phone\s+no[:\s]+([+\d\s\-\(\)]+)/i,
    /phone\s+number[:\s]+([+\d\s\-\(\)]+)/i,
    /contact[:\s]+([+\d\s\-\(\)]+)/i,
    /contact\s+no[:\s]+([+\d\s\-\(\)]+)/i,
    /contact\s+number[:\s]+([+\d\s\-\(\)]+)/i,
    /mobile[:\s]+([+\d\s\-\(\)]+)/i,
    /mobile\s+no[:\s]+([+\d\s\-\(\)]+)/i,
    /mobile\s+number[:\s]+([+\d\s\-\(\)]+)/i,
    /number[:\s]+([+\d\s\-\(\)]+)/i,
    /tel[:\s]+([+\d\s\-\(\)]+)/i,
    /call[:\s]+([+\d\s\-\(\)]+)/i,
    /his\s+phone[:\s]+([+\d\s\-\(\)]+)/i,
    /her\s+phone[:\s]+([+\d\s\-\(\)]+)/i,
    /his\s+contact[:\s]+([+\d\s\-\(\)]+)/i,
    /her\s+contact[:\s]+([+\d\s\-\(\)]+)/i,
    /his\s+mobile[:\s]+([+\d\s\-\(\)]+)/i,
    /her\s+mobile[:\s]+([+\d\s\-\(\)]+)/i,
    // International formats
    /(\+\d{1,3}[\s\-]?\d{1,4}[\s\-]?\d{1,4}[\s\-]?\d{1,4})/,
    // US/India formats
    /(\d{3}[\s\-]?\d{3}[\s\-]?\d{4})/,
    // Standalone numbers (10-15 digits, but not age)
    /(?<!\w)(\d{10,15})(?!\w)/,
  ];
  
  for (const pattern of phonePatterns) {
    const match = message.match(pattern);
    if (match) {
      person.phone = match[1].trim();
      console.log('✅ Phone found:', person.phone);
      break;
    }
  }
  
  // If no phone found, try to extract any remaining number that might be a phone
  if (!person.phone) {
    const remainingNumbers = message.match(/(\d{10,15})/g);
    if (remainingNumbers && remainingNumbers.length > 0) {
      // Check if any of these numbers could be a phone (not age, not part of email)
      for (const number of remainingNumbers) {
        const cleanNumber = number.replace(/\s/g, '');
        if (cleanNumber.length >= 10 && cleanNumber.length <= 15) {
          // Check if this number appears in age context
          const ageContext = new RegExp(`age[:\s]+${number}|${number}\\s+years?\\s+old`, 'i');
          const emailContext = new RegExp(`@.*${number}|${number}@`, 'i');
          
          if (!ageContext.test(message) && !emailContext.test(message)) {
            person.phone = number;
            console.log('✅ Phone found (fallback):', person.phone);
            break;
          }
        }
      }
    }
  }
  
  console.log('🎉 Final parsed data:', person);
  return person;
}

// Helper function to check email uniqueness
async function checkEmailExists(email, excludeId = null) {
  if (useDatabase) {
    const query = { email };
    if (excludeId) {
      query._id = { $ne: new ObjectId(excludeId) };
    }
    return await collection.findOne(query);
  } else {
    return persons.find(p => p.email === email && p._id !== excludeId);
  }
}

// Helper function to find person by ID
async function findPersonById(id) {
  if (useDatabase) {
    return await collection.findOne({ _id: new ObjectId(id) });
  } else {
    return persons.find(p => p._id === id);
  }
}

// Helper function to clean phone number
function cleanPhoneNumber(phone) {
  if (!phone) return null;
  
  // Remove all non-digit characters except + at the beginning
  let cleaned = phone.replace(/[^\d+]/g, '');
  
  // Ensure it starts with + if it's an international number
  if (cleaned.length > 10 && !cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }
  
  return cleaned;
}

// Helper function to save data
async function saveData(newPerson) {
  // Clean phone number before saving
  if (newPerson.phone) {
    newPerson.phone = cleanPhoneNumber(newPerson.phone);
    console.log('📱 Phone number cleaned:', newPerson.phone);
  }
  
  if (useDatabase) {
    const result = await collection.insertOne(newPerson);
    newPerson._id = result.insertedId;
    console.log('✅ Successfully saved to MongoDB with ID:', result.insertedId);
  } else if (useFileStorage) {
    newPerson._id = (persons.length + 1).toString();
    persons.push(newPerson);
    await saveToFile();
    console.log('✅ Successfully saved to file storage');
  } else {
    newPerson._id = (persons.length + 1).toString();
    persons.push(newPerson);
    console.log('✅ Successfully saved to in-memory storage');
  }
  return newPerson;
}

// Function to call Python Flask app
async function callPythonApp(userMessage, userData) {
  try {
    console.log('🔄 Making API call to Python Flask app...');
    console.log('📤 Sending data:', { message: userMessage, userData });
    
    const response = await axios.post(`${PYTHON_APP_URL}/chat`, {
      message: userMessage,
      userData: userData
    }, {
      timeout: 30000 // 30 second timeout
    });
    
    console.log('📥 Received response from Python app:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error calling Python Flask app:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Make sure the Python Flask app (app.py) is running on port 5000');
    }
    return {
      response: "Sorry, the AI processing service is currently unavailable. Your data has been saved locally."
    };
  }
}

async function sendWelcomeEmail(personData) {
  try {
    console.log('📧 Sending welcome email to:', personData.email);
    console.log('📤 Person data for email:', personData);
    
    const response = await axios.post(`${PYTHON_APP_URL}/send-email`, {
      person: personData
    }, {
      timeout: 30000 // 30 second timeout
    });
    
    console.log('📥 Email response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error sending welcome email:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Make sure the Python Flask app (app.py) is running on port 5000');
    }
    throw error;
  }
}

// Routes
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }
    
    // Handle help command
    if (message.toLowerCase().includes('help')) {
      return res.json({
        message: `📋 **Available Commands:**

**Add Person (Flexible Format):**
- "Add Jade Wilson, who is 21 years old and his hobbies are coding and drawing. His email is: wilsonJade219@gmail.com. Currently, his working as a SDE"
- "Add John Doe, email: john@example.com, age: 30, interests: Technology, Reading"
- "Add Sarah Smith who is 25 years old, her email is sarah@example.com, she likes music and cooking"

**Natural Language Examples:**
- "Add Mike Johnson, 28 years old, working as a developer, hobbies are gaming and hiking, email: mike@dev.com"
- "Add Lisa Brown who is 32, her job is designer, she's into art and photography, contact: lisa@design.com"
- "Add Alex Chen, age 26, his interests are photography and travel, working as a designer, email: alex@design.com"

**Phone Number Examples:**
- "Add Tom Wilson, phone: +1234567890, email: tom@example.com"
- "Add Mary Smith, contact: 9876543210, email: mary@example.com"
- "Add David Lee, mobile: +1-555-123-4567, email: david@example.com"

**Extracted Fields:**
✅ Name, Email, Age, Job, Interests/Hobbies, Phone

**Quick Actions:**
- Use the quick action buttons above for templates
- Use ↑↓ arrow keys to navigate message history

**Search & Download:**
- Use the search bar in Person Database to find people
- Click "Download CSV" to export the list

**Tips:**
- You can include: name, email, age, phone, interests, job
- At minimum, provide name and email
- Use natural language - the system understands any format!
- Hobbies/interests can be separated by commas or "and"
- Phone numbers can be in any format: +1234567890, 1234567890, etc.

**Storage Mode:** ${useDatabase ? 'MongoDB Database' : useFileStorage ? 'File Storage' : 'In-Memory'}`
      });
    }
    
    // Parse person information from message using flexible parsing
    const personInfo = parseFlexibleInput(message);
    
    console.log('📊 Parsed person info:', personInfo);
    
    if (!personInfo.name || !personInfo.email) {
      console.log('❌ Missing required fields - name or email');
      return res.json({
        message: 'Please provide at least a name and email. Example: "Add John Doe, email: john@example.com, age: 30, interests: Technology, Reading"'
      });
    }
    
    console.log('✅ Required fields present - proceeding to storage');
    console.log(`💾 Storage mode: ${useDatabase ? 'MongoDB' : 'In-Memory'}`);
    
    // Check if email already exists
    const existingPerson = await checkEmailExists(personInfo.email);
    if (existingPerson) {
      console.log(`❌ Email ${personInfo.email} already exists`);
      return res.json({
        message: `❌ Email ${personInfo.email} already exists in the database. Please use a different email.`
      });
    }
    
    console.log('✅ Email is unique - proceeding to save');
    
    // Add to storage
    const newPerson = {
      ...personInfo,
      createdAt: new Date().toISOString()
    };
    
    console.log('📝 Person data to save:', newPerson);
    
    const savedPerson = await saveData(newPerson);
    
    // Call Python Flask app for AI processing
const pythonResponse = await callPythonApp(message, savedPerson);

// Send welcome email to the person
let emailResponse = null;
try {
  emailResponse = await sendWelcomeEmail(savedPerson);
  console.log('📧 Welcome email sent successfully');
} catch (error) {
  console.error('❌ Error sending welcome email:', error);
}

// Combine local storage success with Python AI response
const combinedResponse = {
  message: `✅ Successfully added ${savedPerson.name} to the ${useDatabase ? 'database' : 'storage'}!`,
  person: savedPerson,
  aiResponse: pythonResponse.response,
  emailSent: emailResponse ? true : false
};
    
    res.json(combinedResponse);
    
  } catch (error) {
    console.error('Error processing chat message:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/persons', async (req, res) => {
  try {
    let personsList;
    if (useDatabase) {
      personsList = await collection.find({}).toArray();
    } else {
      personsList = persons;
    }
    res.json({ persons: personsList });
  } catch (error) {
    console.error('Error fetching persons:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update person endpoint
app.put('/api/persons/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, age, phone, interests, job } = req.body;
    
    console.log(`🔄 Update request for person ID: ${id}`);
    console.log(`📝 Update data:`, { name, email, age, phone, interests, job });
    
    // Validate ObjectId for MongoDB
    if (useDatabase && !ObjectId.isValid(id)) {
      console.log(`❌ Invalid ObjectId: ${id}`);
      return res.status(400).json({ error: 'Invalid person ID format' });
    }
    
    // Check if email is being changed and if it already exists
    if (email) {
      const existingPerson = await checkEmailExists(email, id);
      if (existingPerson) {
        console.log(`❌ Email already exists: ${email}`);
        return res.status(400).json({ error: 'Email already exists' });
      }
    }
    
    if (useDatabase) {
      const result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        {
          $set: {
            ...(name && { name }),
            ...(email && { email }),
            ...(age && { age }),
            ...(phone && { phone }),
            ...(interests && { interests }),
            ...(job && { job }),
            updatedAt: new Date().toISOString()
          }
        },
        { returnOriginal: false }
      );
      
      if (!result.value) {
        return res.status(404).json({ error: 'Person not found' });
      }
      
      res.json({
        message: `Successfully updated ${result.value.name}`,
        person: result.value
      });
    } else {
      const personIndex = persons.findIndex(p => p._id === id);
      if (personIndex === -1) {
        return res.status(404).json({ error: 'Person not found' });
      }
      
      persons[personIndex] = {
        ...persons[personIndex],
        ...(name && { name }),
        ...(email && { email }),
        ...(age && { age }),
        ...(phone && { phone }),
        ...(interests && { interests }),
        ...(job && { job }),
        updatedAt: new Date().toISOString()
      };
      
      // Save to file if using file storage
      if (useFileStorage) {
        await saveToFile();
      }
      
      res.json({
        message: `Successfully updated ${persons[personIndex].name}`,
        person: persons[personIndex]
      });
    }
    
  } catch (error) {
    console.error('Error updating person:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete person endpoint
app.delete('/api/persons/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log(`🗑️ Delete request for person ID: ${id}`);
    
    // Validate ObjectId for MongoDB
    if (useDatabase && !ObjectId.isValid(id)) {
      console.log(`❌ Invalid ObjectId: ${id}`);
      return res.status(400).json({ error: 'Invalid person ID format' });
    }
    
    if (useDatabase) {
      const result = await collection.findOneAndDelete({ _id: new ObjectId(id) });
      
      if (!result.value) {
        return res.status(404).json({ error: 'Person not found' });
      }
      
      res.json({
        message: `Successfully deleted ${result.value.name}`,
        person: result.value
      });
    } else {
      const personIndex = persons.findIndex(p => p._id === id);
      if (personIndex === -1) {
        return res.status(404).json({ error: 'Person not found' });
      }
      
      const deletedPerson = persons[personIndex];
      persons.splice(personIndex, 1);
      
      // Save to file if using file storage
      if (useFileStorage) {
        await saveToFile();
      }
      
      res.json({
        message: `Successfully deleted ${deletedPerson.name}`,
        person: deletedPerson
      });
    }
    
  } catch (error) {
    console.error('Error deleting person:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Initialize database connection and start server
async function startServer() {
  await connectToDatabase();
  
  app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
    console.log(`📧 API endpoints:`);
    console.log(`   POST /api/chat - Send chat messages (with email sending)`);
    console.log(`   GET /api/persons - Get person list`);
    console.log(`   PUT /api/persons/:id - Update person`);
    console.log(`   DELETE /api/persons/:id - Delete person`);
    const storageMode = useDatabase ? 'MongoDB Database' : useFileStorage ? 'File Storage' : 'In-Memory';
    console.log(`💾 Storage: ${storageMode}`);
    console.log(`🤖 Python AI Integration: ${PYTHON_APP_URL}`);
    console.log(`📧 Email sending: Enabled via Flask mail`);
  });
}

startServer().catch(console.error); 