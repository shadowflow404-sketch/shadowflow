import { config } from '../config.js';

const POLLINATIONS_API = 'https://image.pollinations.ai/prompt/';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

export interface ImageGenerationOptions {
  width?: number;
  height?: number;
  seed?: number;
  model?: string;
}

export async function generateImage(
  prompt: string,
  options: ImageGenerationOptions = {}
): Promise<string> {
  const { width = 1024, height = 1024 } = options;
  
  if (config.GEMINI_API_KEY) {
    try {
      return await generateWithNanoBanana(prompt);
    } catch (error) {
      console.warn('[ImageGen] Nano Banana falló, usando Pollinations:', error);
      return generateWithPollinations(prompt, width, height);
    }
  }
  
  return generateWithPollinations(prompt, width, height);
}

async function generateWithNanoBanana(prompt: string): Promise<string> {
  const url = `${GEMINI_API_URL}?key=${config.GEMINI_API_KEY}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: `Generate a high quality, detailed and visually stunning image: ${prompt}`
        }]
      }],
      generationConfig: {
        responseModalities: ['IMAGE', 'TEXT']
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Nano Banana API Error: ${response.status} - ${errorText}`);
  }

  const data: any = await response.json();
  
  if (data.candidates && data.candidates[0]?.content?.parts) {
    for (const part of data.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }
  
  throw new Error('No image in Nano Banana response');
}

function generateWithPollinations(prompt: string, width: number, height: number): string {
  const params = new URLSearchParams({
    width: width.toString(),
    height: height.toString(),
    nologo: 'true'
  });
  
  const encodedPrompt = encodeURIComponent(prompt);
  return `${POLLINATIONS_API}${encodedPrompt}?${params.toString()}`;
}

export async function generateCardImage(prompt: string): Promise<string> {
  const cardPrompt = `${prompt}, TCG card format, portrait orientation, 2:3 aspect ratio, dark ornate frame, holographic effects, professional card art`;
  return generateImage(cardPrompt, { width: 768, height: 1152 });
}

export async function generateCharacterImage(prompt: string): Promise<string> {
  return generateImage(prompt, { width: 1024, height: 1024 });
}

export function truncatePrompt(prompt: string, maxLength: number = 900): string {
  if (prompt.length <= maxLength) return prompt;
  return prompt.substring(0, maxLength - 3) + '...';
}
