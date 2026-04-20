const POLLINATIONS_API = 'https://image.pollinations.ai/prompt/';

export async function generateImage(prompt: string, width: number = 768, height: number = 1024): Promise<string> {
  const encodedPrompt = encodeURIComponent(prompt);
  const url = `${POLLINATIONS_API}${encodedPrompt}?width=${width}&height=${height}&seed=${Math.floor(Math.random() * 1000000)}&nologo=true`;
  
  return url;
}

export async function generateCardImage(prompt: string): Promise<string> {
  const cardPrompt = `${prompt}, TCG card format, portrait orientation, 2:3 aspect ratio, dark ornate frame, holographic effects, professional card art`;
  return generateImage(cardPrompt, 768, 1152);
}

export function truncatePromptForPollinations(prompt: string, maxLength: number = 900): string {
  if (prompt.length <= maxLength) return prompt;
  return prompt.substring(0, maxLength - 3) + '...';
}
