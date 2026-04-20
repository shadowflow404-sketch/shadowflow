import { config } from '../config.js';
import textToSpeech from '@google-cloud/text-to-speech';

const ttsClient = new textToSpeech.TextToSpeechClient();

export async function synthesizeSpeech(text: string): Promise<Buffer> {
  try {
    const request = {
      input: { text: text },
      voice: {
        languageCode: 'es-ES',
        name: 'es-ES-Neural2-B',
        ssmlGender: 'MALE' as const
      },
      audioConfig: {
        audioEncoding: 'MP3' as const,
        speakingRate: 0.85,
        pitch: -1.5
      }
    };

    const [response] = await ttsClient.synthesizeSpeech(request);
    
    if (!response.audioContent) {
      throw new Error('Google TTS returned empty audio content');
    }

    return Buffer.from(response.audioContent as Uint8Array);
  } catch (error: any) {
    console.error('[TTS] Google Cloud TTS Error:', error.message);
    throw error;
  }
}
