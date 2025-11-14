import { GoogleGenAI, Type } from "@google/genai";
import { Agent } from '../types';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = (reader.result as string).split(',')[1];
      resolve(result);
    };
    reader.onerror = (error) => reject(error);
  });
};

const model = 'gemini-2.5-flash';

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        site: {
            type: Type.STRING,
            description: "Le nom complet du site client, combinant le client et le site (par exemple, 'abattoir | elmhamdia').",
        },
        agents: {
            type: Type.ARRAY,
            description: "Une liste de tous les agents trouvés dans le document.",
            items: {
                type: Type.OBJECT,
                properties: {
                    prenom: {
                        type: Type.STRING,
                        description: "Le prénom de l'agent.",
                    },
                    nom: {
                        type: Type.STRING,
                        description: "Le nom de famille de l'agent.",
                    },
                },
                required: ["prenom", "nom"],
            },
        },
    },
    required: ["site", "agents"],
};

// FIX: Per Gemini API guidelines, the API key must be sourced from `process.env.API_KEY` and not passed as an argument.
export const extractAgentsFromFile = async (file: File): Promise<Omit<Agent, 'id'>[] | null> => {
    if (file.type !== 'application/pdf') {
        console.error('Invalid file type:', file.type);
        return null;
    }

    // FIX: Per Gemini API guidelines, initialize with apiKey from process.env.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const maxRetries = 3;
    let delay = 1500; // Initial retry delay

    try {
        const base64Data = await fileToBase64(file);

        const filePart = {
            inlineData: {
                mimeType: file.type,
                data: base64Data,
            },
        };

        const textPart = {
            text: "Votre mission est d'agir comme un expert en extraction de données à partir de documents PDF. Analysez attentivement le document fourni pour en extraire deux types d'informations : le lieu de travail et une liste de noms d'agents.\n\n1.  **Identifier le Lieu de Travail (Site Client)** : Recherchez dans tout le document des informations qui identifient un client et un site. Ces informations se trouvent souvent en haut de la page. Combinez-les pour former un nom de site unique et descriptif (par exemple, 'Client | Site' ou simplement 'Nom du Client' si le site n'est pas spécifié). S'il n'y a absolutely aucune information de ce type, laissez la valeur du site vide.\n\n2.  **Extraire la Liste des Agents**: Identifiez une liste de noms de personnes. Cette liste est souvent présentée sous forme de tableau ou de colonne. Extrayez chaque nom complet que vous trouvez.\n\n3.  **Mettre en Forme la Sortie**: Pour chaque nom complet, séparez-le en 'prénom' et 'nom'. Faites de votre mieux pour les noms complexes ; en général, le premier mot est le prénom. Vous devez impérativement retourner un objet JSON conforme au schéma fourni. Si le document ne contient aucune liste d'agents, retournez un objet JSON avec une chaîne vide pour 'site' et une liste vide pour 'agents'. Ne retournez rien d'autre que l'objet JSON.",
        };

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const response = await ai.models.generateContent({
                    model: model,
                    contents: { parts: [textPart, filePart] },
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: responseSchema,
                    },
                });

                const parsedJson = JSON.parse(response.text);
                
                if (parsedJson && typeof parsedJson.site === 'string' && Array.isArray(parsedJson.agents)) {
                    if (parsedJson.agents.length === 0) {
                        return [];
                    }
                    
                    let siteName = parsedJson.site.trim();
                    if (!siteName) {
                        siteName = file.name.replace(/\.pdf$/i, '');
                    }

                     const extractedAgents: Omit<Agent, 'id'>[] = parsedJson.agents.map((agent: any) => {
                        const prenom = agent.prenom?.trim();
                        const nom = agent.nom?.trim();
                        
                        if (prenom && nom) {
                            return {
                                prenom: prenom,
                                nom: nom,
                                site: siteName,
                                pdfFile: file,
                            };
                        }
                        return null;
                    }).filter((a): a is Omit<Agent, 'id'> => a !== null);
                    
                    return extractedAgents;

                } else {
                    console.error("Parsed JSON does not match expected structure:", parsedJson);
                    return null;
                }
            } catch (error) {
                if (error instanceof Error && (error.message.includes('RESOURCE_EXHAUSTED') || error.message.toLowerCase().includes('quota'))) {
                    if (attempt === maxRetries) {
                        console.error(`Failed to process file ${file.name} after ${maxRetries} attempts due to quota issues.`);
                        throw new Error("USER_QUOTA_EXCEEDED"); // Final failure
                    }
                    console.warn(`Rate limit hit for ${file.name}. Retrying in ${delay / 1000}s... (Attempt ${attempt}/${maxRetries})`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    delay *= 2; // Exponential backoff for next attempt
                } else {
                    // Non-retriable error
                    throw error;
                }
            }
        }
    } catch (error) {
        // This outer catch will now handle non-retriable errors or the final re-thrown quota error
        if (error instanceof Error && error.message !== "USER_QUOTA_EXCEEDED") {
            console.error(`Failed to process file ${file.name}:`, error);
        } else if (error instanceof Error && error.message === "USER_QUOTA_EXCEEDED") {
            throw error; // Propagate the specific error for the UI to handle
        }
        return null;
    }

    return null; // Should not be reached
};