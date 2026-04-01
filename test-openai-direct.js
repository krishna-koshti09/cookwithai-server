import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function testOpenAI() {
  try {
    console.log('Testing OpenAI API for single ingredient recipe generation...');
    console.log('API Key loaded:', !!process.env.OPENAI_API_KEY);
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{
        role: 'user',
        content: 'Generate 3 simple recipes using only tomato. Return as JSON array with title and ingredients only.'
      }],
      temperature: 0.75,
      max_tokens: 500
    });
    
    console.log('✅ OpenAI API is working!');
    console.log('Response length:', response.choices[0].message.content.length, 'chars');
    console.log('Response:', response.choices[0].message.content);
  } catch(err) {
    console.log('❌ OpenAI API Error:', err.message);
    console.log('Error code:', err.code);
  }
}

testOpenAI();
