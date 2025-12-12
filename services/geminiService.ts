import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, SugarEntry, AdviceResult } from "../types";

// Helper to convert base64 to correct format if needed, 
// though the new SDK handles standard base64 strings in inlineData.

export const analyzeImageForSugar = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key is missing. Please set process.env.API_KEY.");
    }

    const ai = new GoogleGenAI({ apiKey });

    // Detect mime type dynamically
    const mimeMatch = base64Image.match(/^data:(image\/[a-zA-Z+]+);base64,/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    // Clean base64 string (remove the data URL header)
    const cleanBase64 = base64Image.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64
            }
          },
          {
            text: "Analyze this image to identify the food or drink. Estimate the total sugar content in grams. If there are multiple items, sum them up. Provide a short explanation."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            foodName: {
              type: Type.STRING,
              description: "A short, concise name of the identified food or drink."
            },
            sugarGrams: {
              type: Type.NUMBER,
              description: "The estimated sugar content in grams."
            },
            explanation: {
              type: Type.STRING,
              description: "A very brief explanation (under 20 words) of how the estimate was derived or serving size assumptions."
            }
          },
          required: ["foodName", "sugarGrams", "explanation"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini.");
    }

    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    throw error;
  }
};

export const generateHealthAdvice = async (entries: SugarEntry[]): Promise<AdviceResult> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key missing");
    
    const ai = new GoogleGenAI({ apiKey });

    // Filter last 30 days
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    const recentEntries = entries.filter(e => e.timestamp > thirtyDaysAgo);

    if (recentEntries.length === 0) {
      // Return generic advice if no data
      return {
        score: 100,
        title: "Clean Slate",
        summary: "You haven't logged any sugar intake recently. Keep tracking to get personalized insights!",
        tips: ["Start logging your meals daily.", "Drink water instead of sugary drinks.", "Check labels for hidden sugars."],
        warnings: []
      };
    }

    // Format data for the prompt
    const historyText = recentEntries.map(e => 
      `- ${new Date(e.timestamp).toLocaleDateString()}: ${e.foodName} (${e.sugarGrams}g)`
    ).join("\n");

    const prompt = `
      Analyze the following sugar intake log for the last 30 days. 
      The recommended daily limit is roughly 50g.
      
      Log:
      ${historyText}

      Provide a health assessment. 
      - Score: 0-100 (100 is perfect/low sugar, 0 is very high sugar).
      - Title: A catchy 2-3 word persona (e.g. "Sugar Crasher", "Balanced Eater").
      - Summary: A friendly but honest paragraph analyzing their habits.
      - Tips: 3 specific, actionable improvement tips based on the food items listed.
      - Warnings: 1-2 warnings if they are consistently exceeding limits or spiking.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            tips: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            warnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["score", "title", "summary", "tips", "warnings"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No advice generated");

    return JSON.parse(text) as AdviceResult;

  } catch (error) {
    console.error("Advice generation failed:", error);
    throw error;
  }
};