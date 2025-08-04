// Test script for email functionality
const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:3001/api';
const FLASK_URL = 'http://localhost:5000';

async function testEmailFunctionality() {
  console.log('🧪 Testing Email Functionality...\n');

  try {
    // Test 1: Direct Flask email endpoint
    console.log('1. Testing direct Flask email endpoint...');
    const testPerson = {
      name: 'Test User',
      email: 'test@example.com',
      age: 25,
      phone: '+1234567890',
      interests: 'Technology, AI, Machine Learning',
      job: 'Software Engineer'
    };

    const flaskResponse = await fetch(`${FLASK_URL}/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ person: testPerson }),
    });

    if (flaskResponse.ok) {
      const flaskResult = await flaskResponse.json();
      console.log('✅ Direct Flask email test successful:', flaskResult.message);
    } else {
      const errorData = await flaskResponse.json();
      console.log('❌ Direct Flask email test failed:', errorData.error);
    }

    // Test 2: Backend chat endpoint with email sending
    console.log('\n2. Testing backend chat endpoint with email sending...');
    const chatMessage = 'Add John Doe, email: john.doe@test.com, age: 30, interests: Programming, Reading, job: Developer, phone: +1987654321';

    const chatResponse = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: chatMessage }),
    });

    if (chatResponse.ok) {
      const chatResult = await chatResponse.json();
      console.log('✅ Backend chat with email test successful');
      console.log('📧 Message:', chatResult.message);
      console.log('📧 Email sent:', chatResult.emailSent);
      console.log('🤖 AI Response:', chatResult.aiResponse);
    } else {
      const errorData = await chatResponse.json();
      console.log('❌ Backend chat test failed:', errorData.error);
    }

    console.log('\n🎉 Email functionality test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n💡 Make sure both servers are running:');
    console.log('   - Backend: node server.js (port 3001)');
    console.log('   - Flask: python app.py (port 5000)');
  }
}

// Run the test
testEmailFunctionality(); 