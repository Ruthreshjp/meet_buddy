const https = require('https');
const dotenv = require('dotenv');

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

console.log('API Key loaded:', API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT FOUND');
console.log('\n--- Testing Direct API Access ---\n');

// Test 1: List available models
function testListModels() {
  return new Promise((resolve, reject) => {
    const url = `https://generativelanguage.googleapis.com/v1/models?key=${API_KEY}`;
    
    https.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => { data += chunk; });
      
      res.on('end', () => {
        console.log(`Status Code: ${res.statusCode}\n`);
        
        if (res.statusCode === 200) {
          const models = JSON.parse(data);
          console.log('✅ Available Models:');
          if (models.models) {
            models.models.forEach(m => {
              const methods = m.supportedGenerationMethods || [];
              if (methods.includes('generateContent')) {
                console.log(`  - ${m.name}`);
              }
            });
          }
          resolve(models);
        } else {
          console.log('❌ Error Response:', data);
          reject(new Error(data));
        }
      });
    }).on('error', (err) => {
      console.log('❌ Request Error:', err.message);
      reject(err);
    });
  });
}

// Test 2: Try generating content with the first available model
async function testGeneration(modelName) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      contents: [{
        parts: [{
          text: 'Say hello in one word'
        }]
      }]
    });
    
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1/${modelName}:generateContent?key=${API_KEY}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': postData.length
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => { data += chunk; });
      
      res.on('end', () => {
        console.log(`\n--- Testing Generation with ${modelName} ---`);
        console.log(`Status Code: ${res.statusCode}\n`);
        
        if (res.statusCode === 200) {
          const result = JSON.parse(data);
          console.log('✅ Success! Response:', 
            result.candidates[0].content.parts[0].text);
          resolve(result);
        } else {
          console.log('❌ Error:', data);
          reject(new Error(data));
        }
      });
    });
    
    req.on('error', (err) => {
      console.log('❌ Request Error:', err.message);
      reject(err);
    });
    
    req.write(postData);
    req.end();
  });
}

// Run tests
(async () => {
  try {
    const models = await testListModels();
    
    // Find first model that supports generateContent
    if (models.models) {
      const contentModel = models.models.find(
        m => m.supportedGenerationMethods && 
             m.supportedGenerationMethods.includes('generateContent')
      );
      
      if (contentModel) {
        await testGeneration(contentModel.name);
      }
    }
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  }
})();
