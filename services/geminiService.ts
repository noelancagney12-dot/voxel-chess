
import { GoogleGenAI, Type } from "@google/genai";

const QUOTA_EXCEEDED_MESSAGE = "Gemini API quota exceeded. Please check your billing and usage limits.";

export async function getChessAdvice(fen: string, history: string[]): Promise<string> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const prompt = `
      You are a World Chess Grandmaster. 
      Analyze the current game state provided in FEN format.
      Current FEN: ${fen}
      Move history: ${history.join(', ')}
      
      Provide a concise 2-sentence advice for the current player. 
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "I'm thinking... but the board looks complex!";
  } catch (error: any) {
    console.error("Gemini advice error:", error);
    if (error.status === 429 || error.status === 'RESOURCE_EXHAUSTED') {
      return QUOTA_EXCEEDED_MESSAGE;
    }
    return "The Grandmaster is currently unavailable.";
  }
}

export async function getBestMove(fen: string, history: string[]): Promise<string | null> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const prompt = `
      You are a powerful chess engine. Given the current FEN and history, return the absolute best move for the current player.
      Current FEN: ${fen}
      History: ${history.join(', ')}
      
      Return ONLY a JSON object with a single key "move" containing the move in SAN format (e.g. "e4", "Nf3", "O-O", "exd5").
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            move: { type: Type.STRING, description: "The move in SAN format" }
          },
          required: ["move"]
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    return data.move || null;
  } catch (error: any) {
    console.error("Gemini move error:", error);
    if (error.status === 429 || error.status === 'RESOURCE_EXHAUSTED') {
      // For move generation, we return null to signify failure, and App.tsx will handle the display
      console.warn(QUOTA_EXCEEDED_MESSAGE);
      return null; 
    }
    return null;
  }
}
