const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// API Route: List Available Models
app.get('/list-models', async (req, res) => {
  try {
    const models = await genAI.listModels();
    const supportedModels = models.filter(m => m.supportedGenerationMethods.includes('generateContent'));
    res.json({ 
      availableModels: supportedModels.map(m => ({
        name: m.name,
        displayName: m.displayName,
        supportedMethods: m.supportedGenerationMethods
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Route: Analyze Transcript
app.post('/analyze-transcript', upload.single('file'), async (req, res) => {
  try {
    let transcript = '';

    // Get transcript from either text input or file upload
    if (req.file) {
      // Read transcript from uploaded file
      const filePath = path.join(__dirname, req.file.path);
      transcript = fs.readFileSync(filePath, 'utf-8');
      
      // Clean up uploaded file
      fs.unlinkSync(filePath);
    } else if (req.body.transcript) {
      transcript = String(req.body.transcript);
    } else {
      return res.status(400).json({ 
        error: 'No transcript provided. Please provide text or upload a file.' 
      });
    }

    // Validate transcript
    if (!transcript || transcript.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Transcript is empty. Please provide valid content.' 
      });
    }

    // Construct the prompt for Gemini
    const prompt = `Analyze the following meeting transcript.

Extract and organize the information into a clear structured format.

Ignore greetings, small talk, filler conversations, and repetitions.

Provide output strictly in this JSON format:

{
  "summary": "Provide a concise summary of the overall discussion",
  "keypoints": ["List", "the", "most", "important", "topics"],
  "actionItems": [
    {
      "task": "Description of task",
      "owner": "Person responsible",
      "deadline": "When it's due",
      "priority": "High/Medium/Low"
    }
  ],
  "importantNotes": ["Critical remarks", "risks", "dependencies", "concerns"]
}

Return ONLY valid JSON, no additional text.

Transcript:
${transcript}`;

    // Try different model names in order of preference
    const modelNames = [
      'models/gemini-2.5-flash',
      'models/gemini-2.5-pro',
      'models/gemini-2.0-flash',
      'models/gemini-2.0-flash-001',
      'models/gemini-2.5-flash-lite',
      'models/gemini-2.0-flash-lite',
    ];
    let responseText = null;
    let usedModelName = null;
    let lastError = null;
    let quotaErrors = [];
    let notFoundErrors = [];
    
    for (const modelName of modelNames) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        console.log(`Trying model: ${modelName}`);
        
        // Call Gemini API
        const result = await model.generateContent(prompt);
        const response = await result.response;
        responseText = response.text();
        usedModelName = modelName;
        console.log(`Successfully used model: ${modelName}`);
        break;
      } catch (error) {
        console.log(`Model ${modelName} failed: ${error.message}`);
        lastError = error;
        
        // Categorize errors
        if (error.message && error.message.includes('429')) {
          quotaErrors.push(modelName);
        } else if (error.message && error.message.includes('404')) {
          notFoundErrors.push(modelName);
        }
        
        continue;
      }
    }
    
    if (!responseText) {
      let errorMessage = 'Unable to generate response from AI model.';
      let details = '';
      
      if (quotaErrors.length > 0) {
        errorMessage = 'API quota exceeded. Please wait for quota reset or use a different API key.';
        details = `Models that exist but exceeded quota: ${quotaErrors.join(', ')}. Quota typically resets daily at midnight Pacific Time. Visit https://makersuite.google.com/app/apikey to get a new API key.`;
      } else if (notFoundErrors.length === modelNames.length) {
        errorMessage = 'No valid models found for your API key.';
        details = 'Please check your API key and ensure it\'s valid at https://makersuite.google.com/app/apikey';
      } else {
        details = lastError ? lastError.message : 'All model attempts failed.';
      }
      
      return res.status(500).json({ 
        error: errorMessage,
        details: details
      });
    }

    // Log the raw response for debugging
    console.log('Raw Gemini response:', responseText.substring(0, 200));

    // Parse JSON response from Gemini
    let analysis;
    try {
      // Clean up response text (remove markdown code blocks if present)
      let cleanedText = responseText.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/```\n?/g, '');
      }
      
      console.log('Cleaned text for parsing:', cleanedText.substring(0, 200));
      analysis = JSON.parse(cleanedText);
      console.log('Parsed analysis:', JSON.stringify(analysis).substring(0, 200));
    } catch (parseError) {
      console.log('JSON parse error:', parseError.message);
      // If Gemini didn't return pure JSON, try to extract it
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysis = JSON.parse(jsonMatch[0]);
        console.log('Extracted and parsed analysis:', JSON.stringify(analysis).substring(0, 200));
      } else {
        console.log('Failed to extract JSON from response');
        throw new Error('Failed to parse Gemini response as JSON');
      }
    }

    // Ensure all expected fields exist
    const formattedResult = {
      summary: analysis.summary || 'No summary available',
      keypoints: analysis.keypoints || [],
      actionItems: analysis.actionItems || [],
      importantNotes: analysis.importantNotes || []
    };

    // Return structured response
    res.json({
      success: true,
      data: formattedResult
    });

  } catch (error) {
    console.error('Error analyzing transcript:', error);
    
    // Handle specific error types
    if (error.message && error.message.includes('API key')) {
      return res.status(401).json({ 
        error: 'Invalid API key. Please check your Gemini API key.' 
      });
    }
    
    if (error.message && error.message.includes('quota')) {
      return res.status(429).json({ 
        error: 'API quota exceeded. Please try again later.' 
      });
    }

    res.status(500).json({ 
      error: 'Failed to analyze transcript. Please try again.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT}/health to check server status`);
});
