
import { GoogleGenAI, Modality } from "@google/genai";

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const generateTryOnImage = async (
  sareeFile: File,
  personFile: File
): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const sareePart = await fileToGenerativePart(sareeFile);
    const personPart = await fileToGenerativePart(personFile);

    const prompt = `Analyze the first image to understand the saree's design, fabric, and drape. Analyze the second image to understand the person's body shape, pose, and existing clothing. Your task is to realistically and seamlessly place the saree from the first image onto the person in the second image. The final output should be a photorealistic image showing the person wearing the saree, maintaining their original pose and background. The saree should drape naturally on their body. The original clothing of the person must be completely replaced by the saree.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
            parts: [
                sareePart,
                personPart,
                { text: prompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
    }
    
    // Fallback or error if no image part is found
    const textResponse = response.text;
    throw new Error(`AI could not generate an image. Response: ${textResponse || 'No image data found.'}`);
};
