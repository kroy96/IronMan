import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface PersonalityProfile {
  archetype: string;
  analysis: string;
  powerLevel: number;
  alignment: string;
  glitchCode: string;
}

export async function analyzePersonality(characters: string[]): Promise<PersonalityProfile> {
  const prompt = `Analyze the personality of a human who identifies with these Marvel characters: ${characters.join(", ")}. 
  Provide a cryptic, machine-like, retro-futurist neural analysis. 
  The tone should be slightly glitchy and clinical.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          archetype: { type: Type.STRING, description: "A unique, cryptic name for the personality archetype." },
          analysis: { type: Type.STRING, description: "The detailed neural analysis (machine-like tone)." },
          powerLevel: { type: Type.NUMBER, description: "A value from 0 to 100 representing psychic energy." },
          alignment: { type: Type.STRING, description: "Moral alignment (e.g., Chaotic Neutral, Lawful Glitch)." },
          glitchCode: { type: Type.STRING, description: "A random-looking hexadecimal string or cryptic code." },
        },
        required: ["archetype", "analysis", "powerLevel", "alignment", "glitchCode"],
      },
      systemInstruction: "You are a corrupted neural scanner from the year 2099. Your output is clinical, cryptic, and formatted as a personality report. Use terms like 'Neural Pathways', 'Synaptic Firing', 'Data Corruption', and 'Quantum Resonance'.",
    },
  });

  const text = response.text;
  if (!text) throw new Error("NEURAL_LINK_FAILURE: NO_DATA_RETURNED");
  
  return JSON.parse(text);
}
