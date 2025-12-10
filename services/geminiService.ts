import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Chapter } from "../types";

// Initialize the API client
// Note: In a real production app, API keys should be handled securely on a backend.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const OUTLINE_MODEL = 'gemini-2.5-flash';
const CONTENT_MODEL = 'gemini-2.5-flash';
const IMAGE_MODEL = 'gemini-2.5-flash-image';

/**
 * Helper to clean JSON string if it comes wrapped in markdown
 */
const cleanJsonString = (text: string): string => {
  if (!text) return "{}";
  // Remove ```json ... ``` or ``` ... ``` wrappers
  let clean = text.replace(/^```(json)?/, '').replace(/```$/, '');
  return clean.trim();
};

/**
 * Generates the course title and a 10-chapter outline.
 */
export const generateCourseOutline = async (topic: string): Promise<{ title: string; audience: string; chapters: Omit<Chapter, 'content' | 'isLoading'>[] }> => {
  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      courseTitle: { type: Type.STRING, description: "A catchy, professional title for the course/book" },
      targetAudience: { type: Type.STRING, description: "Who this course is for" },
      chapters: {
        type: Type.ARRAY,
        description: "Exactly 10 chapters. Each chapter must have a unique ID from 1 to 10.",
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.INTEGER },
            title: { type: Type.STRING, description: "Chapter title" },
            description: { type: Type.STRING, description: "Brief summary of what this chapter covers" }
          },
          required: ["id", "title", "description"]
        }
      }
    },
    required: ["courseTitle", "targetAudience", "chapters"]
  };

  const prompt = `
    Você é um especialista em design instrucional e criação de e-books.
    Crie a estrutura de um curso/livro completo e detalhado sobre: "${topic}".
    
    REQUISITOS OBRIGATÓRIOS:
    1. O curso DEVE ter EXATAMENTE 10 capítulos numerados de 1 a 10.
    2. O conteúdo deve ser totalmente em Português do Brasil.
    3. Os títulos devem ser atraentes e progressivos (do básico ao avançado).
  `;

  try {
    const response = await ai.models.generateContent({
      model: OUTLINE_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Falha ao gerar o esboço do curso.");

    const json = JSON.parse(cleanJsonString(text));
    
    // Ensure we actually have chapters, or fail gracefully
    if (!json.chapters || !Array.isArray(json.chapters)) {
        throw new Error("Formato de resposta inválido da IA.");
    }

    return {
      title: json.courseTitle,
      audience: json.targetAudience,
      chapters: json.chapters.map((c: any) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        content: null
      }))
    };
  } catch (error) {
    console.error("Erro ao gerar outline:", error);
    throw error;
  }
};

/**
 * Generates the full markdown content for a single chapter.
 */
export const generateChapterContent = async (courseTitle: string, chapter: Chapter): Promise<string> => {
  const prompt = `
    Escreva o conteúdo completo para o Capítulo ${chapter.id}: "${chapter.title}" do livro/curso "${courseTitle}".
    
    Descrição do capítulo: ${chapter.description}.
    
    Diretrizes:
    - Escreva em Português do Brasil.
    - O texto deve ser longo, educativo e detalhado (mínimo de 800 palavras).
    - Use formatação Markdown simples (títulos com #, listas com -, negrito com **).
    - Inclua exemplos práticos quando aplicável.
    - Tom de voz: Profissional, encorajador e claro.
    - NÃO inclua o título do capítulo no início (ele já será exibido pela interface), comece com uma introdução engajadora.
  `;

  try {
    const response = await ai.models.generateContent({
      model: CONTENT_MODEL,
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    return response.text || "Erro ao gerar conteúdo.";
  } catch (error) {
    console.error("Erro ao gerar capítulo:", error);
    return "Desculpe, houve um erro ao gerar este capítulo. Tente novamente mais tarde.";
  }
};

/**
 * Generates a cover image for the book.
 */
export const generateCoverImage = async (title: string, topic: string): Promise<string | null> => {
  const prompt = `
    A minimalistic, high-quality, professional book cover for a book titled "${title}" about "${topic}".
    Modern design, vector art or photorealistic, soft lighting, 4k resolution.
    No text on the image, just art.
  `;

  try {
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: prompt,
      config: {}
    });

    // Iterate through parts to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
        for (const part of parts) {
            if (part.inlineData) {
                return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            }
        }
    }
    return null;

  } catch (error) {
    console.error("Image generation failed:", error);
    // Return a placeholder if generation fails to avoid breaking the flow
    return `https://picsum.photos/800/1200?blur=2`; 
  }
};