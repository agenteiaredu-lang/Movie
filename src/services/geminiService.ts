import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getMovieInsights(title: string, description: string) {
  if (!process.env.GEMINI_API_KEY) {
    return "AI insights are unavailable without an API key.";
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a professional film critic and cinephile. Provide a short (2-3 sentences), engaging, and unique insight into why someone would enjoy the movie titled "${title}". 
      Original plot: ${description}. 
      Focus on themes, mood, or cultural impact. Be creative.`,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Could not generate AI insights at this moment.";
  }
}
