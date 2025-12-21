const fs = require('fs');
const path = require('path');

console.log("🔍 Checking available models...");

// 1. Read API Key manually from .env (No external package needed)
let apiKey = '';
try {
  const envPath = path.resolve(__dirname, '.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  // Find the line starting with GEMINI_API_KEY
  const match = envContent.match(/^GEMINI_API_KEY=(.*)$/m);
  if (match) {
    apiKey = match[1].trim().replace(/^["']|["']$/g, ''); // Remove quotes if present
  }
} catch (e) {
  console.error("❌ Could not read .env file:", e.message);
  process.exit(1);
}

if (!apiKey) {
  console.error("❌ No GEMINI_API_KEY found in .env file.");
  process.exit(1);
}

// 2. Query Google API
async function listModels() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      console.error("❌ API Error:", data.error.message);
      console.error("   (This usually means the Key is invalid or the API is not enabled)");
    } else if (data.models) {
      console.log("\n✅ AVAILABLE MODELS (Copy one of these):");
      console.log("-----------------------------------");
      
      const contentModels = data.models.filter(m => m.supportedGenerationMethods.includes("generateContent"));
      
      if (contentModels.length === 0) {
        console.log("⚠️ No content generation models found.");
      } else {
        contentModels.forEach(model => {
          console.log(`• ${model.name.replace('models/', '')}`);
        });
      }
      console.log("-----------------------------------");
    } else {
      console.log("⚠️ No models found in response.");
    }
  } catch (error) {
    console.error("❌ Network Error:", error.message);
  }
}

listModels();