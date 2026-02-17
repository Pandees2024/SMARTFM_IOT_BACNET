
import { GoogleGenAI, Type } from "@google/genai";

export async function getBuildingInsights(dataSummary: string) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this building telemetry summary and provide expert IWMS insights. 
    Look for:
    1. Predictive maintenance alerts (HVAC faults).
    2. Energy optimization recommendations (Setback strategies).
    3. Workspace optimization (Occupancy vs Energy).
    
    Data Summary:
    ${dataSummary}
    
    Return the response in JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          maintenance: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of maintenance alerts"
          },
          energy: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Energy saving recommendations"
          },
          workspace: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Space utilization insights"
          }
        },
        required: ["maintenance", "energy", "workspace"]
      }
    }
  });

  return JSON.parse(response.text);
}
