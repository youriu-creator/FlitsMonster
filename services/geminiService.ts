
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getRoadInsights = async (reportsCount: number) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Geef een korte, krachtige waarschuwing of tip voor een Nederlandse automobilist op basis van ${reportsCount} actieve flitsmeldingen in de regio. Houd het onder de 15 woorden en gebruik een wijze, kalme "FlitsGoeroe" toon — alsof een zen-meester je waarschuwt.`,
      config: {
        systemInstruction: "Je bent de AI assistent van de app FlitsGoeroe. Je praat in korte, wijze Nederlandse zinnen. Je bent kalm, alert en behulpzaam als een goeroe die alles ziet."
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "De goeroe ziet alles. Rij bewust, rij veilig.";
  }
};
