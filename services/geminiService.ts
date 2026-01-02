
import { GoogleGenAI } from "@google/genai";
import { DailyStorage } from "../types";

// Fix: Moved GoogleGenAI instance creation inside the function to ensure current API key is used.
export async function analyzeReport(entry: DailyStorage): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analiziraj sljedeći dnevni izvještaj prodavnice:
      Dnevni promet: ${entry.report.dailyTurnover} KM
      Gotovina: ${entry.report.cash} KM
      Kartice: ${entry.report.cards} KM
      Virman: ${entry.report.bankTransfer} KM
      Reklamacije: ${entry.report.refunds} KM
      Rashodi: ${entry.report.expenses} KM
      Razlika u kasi: ${entry.difference} KM

      Daj kratak osvrt na uspješnost dana i upozori ako postoji značajan manjak ili neobičan odnos kartica i gotovine. Odgovori na bosanskom jeziku.`,
      config: {
        temperature: 0.7,
      }
    });
    return response.text || "Nije moguće generisati analizu.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Greška prilikom analize podataka.";
  }
}
