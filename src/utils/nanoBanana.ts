import { config } from '../config.js';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

export async function generateImageNanoBanana(prompt: string, width: number = 1024, height: number = 1024): Promise<string> {
  try {
    const url = `${GEMINI_API_URL}?key=${config.GEMINI_API_KEY}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Generate an image with the following description: ${prompt}. Make it high quality, detailed, and visually stunning.`
          }]
        }],
        generationConfig: {
          responseModalities: ['IMAGE', 'TEXT']
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[NanoBanana] API Error:', response.status, errorText);
      throw new Error(`API Error: ${response.status}`);
    }

    const data: any = await response.json();
    
    if (data.candidates && data.candidates[0]?.content?.parts) {
      for (const part of data.candidates[0].content.parts) {
        if (part.inlineData) {
          const imageData = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || 'image/png';
          
          const buffer = Buffer.from(imageData, 'base64');
          
          return `data:${mimeType};base64,${imageData}`;
        }
      }
    }
    
    throw new Error('No image in response');
  } catch (error: any) {
    console.error('[NanoBanana] Error:', error);
    throw error;
  }
}

export async function generateImageUrl(prompt: string, width: number = 1024, height: number = 1024): Promise<string> {
  const base64Image = await generateImageNanoBanana(prompt, width, height);
  return base64Image;
}
