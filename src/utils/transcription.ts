import { config } from '../config.js';

export async function transcribeAudio(audioBuffer: Buffer, fileName: string): Promise<string> {
  const url = 'https://api.groq.com/openai/v1/audio/transcriptions';
  
  const formData = new FormData();
  // Convert Buffer to Blob for FormData
  const blob = new Blob([audioBuffer], { type: 'audio/ogg' });
  formData.append('file', blob, fileName);
  formData.append('model', 'whisper-large-v3');
  formData.append('response_format', 'json');
  formData.append('language', 'es'); // Default to Spanish for Shadowmaster

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.GROQ_API_KEY}`,
      },
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Transcription] Groq Error: ${response.status} - ${errorText}`);
      throw new Error(`Groq transcription failed: ${response.statusText}`);
    }

    const data = await response.json() as any;
    return data.text || '';
  } catch (error: any) {
    console.error("[Transcription] Error de red o API:", error.message);
    throw error;
  }
}
