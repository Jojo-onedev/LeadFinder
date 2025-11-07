import { Company } from "../types";
import { GoogleGenAI, Type } from "@google/genai";

// A simplified version of the Company type for the search results
export type FoundLead = Omit<Company, 'id' | 'status' | 'hasWebsite'>;

/**
 * Calls the Gemini API to find new leads based on industry and city.
 */
export const findLeads = async (industry: string, city: string): Promise<FoundLead[]> => {
    if (!process.env.API_KEY) {
        throw new Error("API key is not configured.");
    }
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `Liste 5 entreprises réelles du secteur "${industry}" situées dans la ville de "${city}". Pour chaque entreprise, fournis le nom, la ville, le secteur d'activité, et une adresse e-mail de contact si elle est publiquement disponible. Ne renvoie que des entreprises pour lesquelles tu peux trouver une adresse e-mail.`;

    const responseSchema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING, description: "Nom de l'entreprise" },
                email: { type: Type.STRING, description: "Email de contact de l'entreprise" },
                city: { type: Type.STRING, description: "Ville où se situe l'entreprise" },
                industry: { type: Type.STRING, description: "Secteur d'activité de l'entreprise" },
            },
            required: ["name", "email", "city", "industry"],
        },
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        const jsonText = response.text.trim();
        const leads = JSON.parse(jsonText);

        if (!Array.isArray(leads)) {
            console.error("Gemini API did not return a valid array:", leads);
            return [];
        }

        // Ensure the results match the search query to avoid hallucinations
        return leads.map(lead => ({
            ...lead,
            city: city, 
            industry: industry
        }));

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("La recherche de prospects a échoué. Veuillez réessayer.");
    }
};