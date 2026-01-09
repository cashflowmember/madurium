
import { GoogleGenAI, Type } from "@google/genai";
import { PlanetInfo } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const FALLBACK_LORES: PlanetInfo[] = [
  {
    name: "Cinturón de Madu X-1",
    description: "Una región densa en asteroides con núcleos de cristal púrpura puro.",
    bonusType: "Madurium"
  },
  {
    name: "Nebulosa Amatista",
    description: "Nubes de gas ionizado que ocultan depósitos masivos de $MADU.",
    bonusType: "Nebula"
  },
  {
    name: "Abismo de Cristal",
    description: "Un planeta fracturado donde el Madurium brota de las grietas tectónicas.",
    bonusType: "Crystal"
  },
  {
    name: "Sector Ultra-Violeta",
    description: "Radiación estelar que ha cristalizado la superficie en gemas de alto valor.",
    bonusType: "Energy"
  }
];

export const generatePlanetLore = async (): Promise<PlanetInfo> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate a unique Sci-Fi sector name and a short one-sentence description for a mining game focused on a purple crystal called Madurium. The description should sound adventurous and profitable.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            bonusType: { type: Type.STRING, description: "One word like 'Crystal', 'Madurium', or 'Nebula'" }
          },
          required: ["name", "description", "bonusType"]
        }
      }
    });

    if (!response.text) throw new Error("Empty response from Gemini");
    
    return JSON.parse(response.text);
  } catch (error: any) {
    // If we hit rate limits (429) or any other error, provide a random high-quality fallback
    console.warn("Gemini API unavailable or quota reached. Using fallback lore.", error?.message);
    
    const randomIndex = Math.floor(Math.random() * FALLBACK_LORES.length);
    return FALLBACK_LORES[randomIndex];
  }
};
