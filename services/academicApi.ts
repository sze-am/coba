
import { GoogleGenAI } from "@google/genai";
import { Message } from "../types";

const API_URL = "https://script.google.com/macros/s/AKfycbzQbIjPkfvKlIq-cet6yTPA7gIf1Yv3WjBRFSfb5Xys_P3RwxVH-ktZ2p249iDEjZRe2A/exec";

export const fetchMessages = async (): Promise<Message[]> => {
  try {
    const res = await fetch(API_URL);
    const raw = await res.json();
    // The format is usually an array of arrays [name, message]
    return raw.map((d: [string, string], index: number) => ({
      id: index,
      nama: d[0],
      pesan: d[1],
      timestamp: Date.now(), // Fallback since GAS might not provide it
    }));
  } catch (error) {
    console.error("Failed to fetch messages:", error);
    return [];
  }
};

export const postMessage = async (nama: string, pesan: string, action: 'send' | 'edit' | 'delete' = 'send', index: number | null = null): Promise<boolean> => {
  const payload = { 
    nama, 
    pesan: action === 'delete' ? '__DELETE__' : pesan, 
    index, 
    action 
  };
  
  try {
    await fetch(API_URL, { 
      method: "POST", 
      body: JSON.stringify(payload) 
    });
    return true;
  } catch (error) {
    console.error("Failed to post message:", error);
    return false;
  }
};

// Gemini Service Integration
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const askTutor = async (question: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a helpful Arabic Professor (Ustadz) specializing in Nahwu (Arabic Grammar). 
      Provide concise and clear explanations for students. 
      Answer in Indonesian. 
      Student question: ${question}`,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });
    return response.text || "Mohon maaf, Ustadz sedang tidak bisa menjawab saat ini.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Terjadi kesalahan pada sistem AI Tutor.";
  }
};
