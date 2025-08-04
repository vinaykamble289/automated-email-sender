// Test script for update and delete functionality
const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:3001/api';

async function testUpdateDelete() {
  console.log('🧪 Testing Update and Delete functionality...\n');

  try {
    // First, get the list of persons
    console.log('1. Fetching persons list...');
    const response = await fetch(`${API_BASE_URL}/persons`);
    const data = await response.json();
    
    if (!data.persons || data.persons.length === 0) {
      console.log('❌ No persons found to test with. Please add some persons first.');
      return;
    }

    const testPerson = data.persons[0];
    console.log(`✅ Found test person: ${testPerson.name} (ID: ${testPerson._id || testPerson.id})`);

    // Test update
    console.log('\n2. Testing update functionality...');
    const updateData = {
      name: testPerson.name + ' (Updated)',
      email: testPerson.email,
      age: testPerson.age,
      phone: testPerson.phone,
      interests: testPerson.interests + ' (Updated)',
      job: testPerson.job + ' (Updated)'
    };

    const updateResponse = await fetch(`${API_BASE_URL}/persons/${testPerson._id || testPerson.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    if (updateResponse.ok) {
      const updateResult = await updateResponse.json();
      console.log('✅ Update successful:', updateResult.message);
    } else {
      const errorData = await updateResponse.json();
      console.log('❌ Update failed:', errorData.error);
    }

    // Test delete
    console.log('\n3. Testing delete functionality...');
    const deleteResponse = await fetch(`${API_BASE_URL}/persons/${testPerson._id || testPerson.id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (deleteResponse.ok) {
      const deleteResult = await deleteResponse.json();
      console.log('✅ Delete successful:', deleteResult.message);
    } else {
      const errorData = await deleteResponse.json();
      console.log('❌ Delete failed:', errorData.error);
    }

    console.log('\n🎉 Test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testUpdateDelete(); 