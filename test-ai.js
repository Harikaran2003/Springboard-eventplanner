const axios = require('axios');

// Test the AI description generation endpoint
async function testAiGeneration() {
  try {
    // First, let's try to register a new user
    try {
      const signupResponse = await axios.post('http://localhost:8082/api/auth/signup', {
        fullName: 'Test Admin',
        email: 'testadmin@eventmate.com',
        password: 'testadmin123',
        confirmPassword: 'testadmin123'
      });
      
      console.log('Signup successful:', signupResponse.data);
    } catch (signupError) {
      console.log('Signup failed or user already exists:', signupError.response?.data || signupError.message);
    }
    
    // Now login to get a valid token
    const loginResponse = await axios.post('http://localhost:8082/api/auth/login', {
      email: 'testadmin@eventmate.com',
      password: 'testadmin123'
    });
    
    console.log('Login successful:', loginResponse.data);
    
    // Now test the AI description generation
    const aiResponse = await axios.post('http://localhost:8082/api/ai/generate', {
      eventTitle: 'Tech Conference 2025',
      keywords: 'innovation, technology, networking'
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginResponse.data.token}`
      }
    });
    
    console.log('AI Generation Result:', aiResponse.data);
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

testAiGeneration();