import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a list of drawing words for the game.
 */
export async function generateGameWords(category: string = 'random'): Promise<string[]> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 3 simple, easy-to-draw nouns for a pictionary game. Category: ${category}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    
    const words = JSON.parse(response.text || "[]");
    return words.length > 0 ? words : ['House', 'Sun', 'Tree'];
  } catch (error) {
    console.error("Gemini Word Gen Error:", error);
    return ['Cat', 'Car', 'Star']; // Fallbacks
  }
}

/**
 * Provides a hint for the current drawing.
 * @param imageBase64 The current canvas state
 * @param secretWord The word being drawn (to avoid spoiling it directly)
 */
export async function getAIHint(imageBase64: string, secretWord: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/png', data: imageBase64 } },
          { text: `Describe this drawing in 3 words or less. Do not use the word "${secretWord}" or any variation of it. Be cryptic.` }
        ]
      }
    });
    return response.text || "...";
  } catch (error) {
    return "I can't see clearly yet...";
  }
}