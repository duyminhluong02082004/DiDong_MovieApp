import { GoogleGenAI, GenerateContentResponse } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env['GOOGLE_GENAI_API_KEY'] || '' });

const model = 'gemini-2.5-flash';

export async function getAIRecommendation(prompt: string): Promise<string> {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: model,
            contents: [{ parts: [{ text: prompt }] }],
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const textResponse = response.text;
        if (textResponse === undefined) {
            console.warn('Gemini API returned an undefined text response.');
            return 'No response text received from the model.';
        }
        return textResponse;
    } catch (error) {
        console.error('Error generating content from Gemini API:', error);
        if (error instanceof Error) {
            throw new Error(`Failed to get response from Gemini API: ${error.message}`);
        }
        throw new Error('An unknown error occurred while communicating with the Gemini API.');
    }
}
