
import { GoogleGenAI, Type } from "@google/genai";
import { EmotionLabel, AnalysisResult } from "../types";

// Always use process.env.API_KEY directly as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyse émotionnelle simulant le pipeline de spécification :
 * Modèle 1 : Vision (Détection micro-expressions)
 * Modèle 2 : Texte (Génération de contenu empathique)
 */
export const analyzeEmotion = async (base64Image: string, userId: string): Promise<AnalysisResult> => {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    Tu agis comme un système d'IA embarqué composé de deux modèles distincts :
    1. Modèle Vision TFLite : Analyse l'image pour détecter l'émotion faciale dominante parmi : Joy, Tristesse, Colère, Neutre, Surprise, Peur, Dégoût. Calcule un score de confiance précis.
    2. Modèle Texte Génératif : À partir de la sortie du Modèle 1, génère :
       - Une description émotionnelle concise.
       - 3 suggestions d'activités personnalisées.
       - 1 message de motivation profondément empathique.
    Réponds EXCLUSIVEMENT en JSON.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: "Analyse cette image et retourne les résultats des modèles Vision et Texte." },
          { inlineData: { mimeType: "image/jpeg", data: base64Image } }
        ]
      }
    ],
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          emotion: { type: Type.STRING, enum: Object.values(EmotionLabel) },
          confidence: { type: Type.NUMBER },
          description: { type: Type.STRING },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          motivation: { type: Type.STRING }
        },
        required: ["emotion", "confidence", "description", "suggestions", "motivation"]
      }
    }
  });

  // Extract text property directly as recommended.
  const data = JSON.parse(response.text || '{}');

  return {
    id: Math.random().toString(36).substr(2, 9),
    userId,
    emotion: data.emotion as EmotionLabel,
    confidence: data.confidence,
    description: data.description,
    suggestions: data.suggestions,
    motivation: data.motivation,
    timestamp: new Date().toISOString(),
  };
};

export const analyzeWeeklyTrend = async (history: AnalysisResult[]): Promise<{
  summary: string;
  improvementScore: number;
  insight: string;
}> => {
  const model = "gemini-3-flash-preview";
  const dataSummary = history.map(h => `${h.timestamp}: ${h.emotion} (Confiance: ${h.confidence})`).join('\n');
  
  const prompt = `
    Analyse cet historique émotionnel des 7 derniers jours :
    ${dataSummary}

    Génère un bilan hebdomadaire structuré :
    - summary : 2 phrases résumant la tendance de la semaine.
    - improvementScore : Un score de 0 à 100 basé sur la stabilité émotionnelle ou l'évolution vers des émotions positives.
    - insight : Un conseil psychologique profond pour la semaine à venir.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          improvementScore: { type: Type.NUMBER },
          insight: { type: Type.STRING }
        },
        required: ["summary", "improvementScore", "insight"]
      }
    }
  });

  // Extract text property directly as recommended.
  return JSON.parse(response.text || '{}');
};
