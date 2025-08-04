// API functions for chat and person management

const API_BASE_URL = 'http://localhost:3001/api'; // Adjust this to match your backend URL
const AI_URL = 'http://localhost:5000'; // Adjust this to match your AI service URL
// Send chat message to backend
export const sendChatMessage = async (message) => {
  try {
    const response1 = await fetch(`${AI_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: message })
      })
      .then(response => response.json())
      .then(data => console.log('POST response:', data))
      .catch(error => console.error('Error:', error));
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    if (!response1.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response1.json();
    return data;
  } catch (error) {
    console.error('Error sending chat message:', error);
    throw error;
  }
};

// Get list of persons from backend
export const getPersonList = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/persons`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching person list:', error);
    throw error;
  }
};

// Update person
export const updatePerson = async (id, personData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/persons/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(personData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating person:', error);
    throw error;
  }
};

// Delete person
export const deletePerson = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/persons/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error deleting person:', error);
    throw error;
  }
};
