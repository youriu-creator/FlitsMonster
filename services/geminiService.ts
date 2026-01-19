
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getRoadInsights = async (reportsCount: number) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Geef een korte, krachtige waarschuwing of tip voor een Nederlandse automobilist op basis van ${reportsCount} actieve meldingen in de regio. Houd het onder de 15 woorden en gebruik een stoere, "FlitsMonster" toon.`,
      config: {
        systemInstruction: "Je bent de AI assistent van de app FlitsMonster. Je praat in korte, krachtige Nederlandse zinnen. Je bent alert en behulpzaam."
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Monsterlijk veel grip op de weg vandaag. Blijf alert!";
  }
};
