import { Injectable } from '@angular/core';
import { GoogleGenAI } from '@google/genai';
import { ChatMessage, GroundingSource } from '../models/chat.model';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private genAI: GoogleGenAI | null = null;
  private readonly apiKey = process.env.API_KEY;

  constructor() {
    if (!this.apiKey) {
      console.error('API_KEY environment variable not found.');
      return;
    }
    this.genAI = new GoogleGenAI({ apiKey: this.apiKey });
  }

  async generateText(prompt: string): Promise<ChatMessage> {
    if (!this.genAI) {
      return {
        sender: 'ai',
        text: 'Gemini AI is not initialized. Please check your API key.',
      };
    }

    try {
      const model = 'gemini-2.5-flash';
      const response = await this.genAI.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const text = response.text;
      const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
      
      let sources: GroundingSource[] = [];
      if (groundingMetadata?.groundingChunks) {
        sources = groundingMetadata.groundingChunks
          .map((chunk: any) => ({
            uri: chunk.web?.uri,
            title: chunk.web?.title,
          }))
          .filter((source: any) => source.uri && source.title);
      }

      return {
        sender: 'ai',
        text: text,
        sources: sources.length > 0 ? sources : undefined,
      };
    } catch (error) {
      console.error('Error generating content with Gemini:', error);
      let errorMessage = 'Sorry, I encountered an error. Please try again.';
      if (error instanceof Error && error.message.includes('API key not valid')) {
          errorMessage = 'The provided API key is not valid. Please check your configuration.'
      }
      return {
        sender: 'ai',
        text: errorMessage,
      };
    }
  }
}
