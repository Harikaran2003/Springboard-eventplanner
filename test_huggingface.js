const axios = require('axios');

// Test Hugging Face API directly
async function testHuggingFaceAPI() {
  const token = process.env.HUGGINGFACE_TOKEN;
  const model = 'facebook/bart-large-cnn';
  const url = `https://router.huggingface.co/hf-inference/models/${model}`;
  
  const payload = {
    inputs: "Generate a short, engaging and creative event description for an event titled 'Tech Conference 2025' with the following keywords: technology, innovation, networking. Make it professional and around 200 words."
  };
  
  try {
    console.log('Making request to:', url);
    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
}

testHuggingFaceAPI();