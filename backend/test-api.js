const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testAPI() {
  console.log('Testing API Key...\n');
  
  // Try to list models if the method exists
  try {
    if (typeof genAI.listModels === 'function') {
      const models = await genAI.listModels();
      console.log('Available models:');
      models.forEach(m => {
        console.log(`- ${m.name} (${m.displayName})`);
        console.log(`  Methods: ${m.supportedGenerationMethods.join(', ')}`);
      });
    } else {
      console.log('listModels method not available in this version\n');
    }
  } catch (error) {
    console.log('Error listing models:', error.message, '\n');
  }
  
  // Test different model configurations
  const modelsToTest = [
    'gemini-pro',
    'gemini-1.5-pro',
    'gemini-1.5-flash',
    'gemini-1.5-flash-8b',
    'models/gemini-pro',
    'models/gemini-1.5-pro',
    'models/gemini-1.5-flash',
  ];
  
  console.log('\nTesting individual models with simple prompt:\n');
  
  for (const modelName of modelsToTest) {
    try {
      console.log(`Testing: ${modelName}...`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent('Say hello');
      const response = await result.response;
      const text = response.text();
      console.log(`✅ SUCCESS: ${modelName}`);
      console.log(`   Response: ${text.substring(0, 50)}...\n`);
      break; // If one works, we're good
    } catch (error) {
      console.log(`❌ FAILED: ${modelName}`);
      console.log(`   Status: ${error.status || 'N/A'}`);
      console.log(`   Full Error: ${error.message}\n`);
    }
  }
}

testAPI();
