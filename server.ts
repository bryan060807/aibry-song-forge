import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

import { buildPromptFromParams } from './src/lib/prompt-builder';

const app = express();
const PORT = 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const defaultInternalInstruction = `You are writing an original song for AIBRY, an artist defined by metal, emotion, and chaos. Write with raw emotional specificity, cinematic imagery, vulnerability, aggression, and survivor-built honesty. Avoid generic motivational language, artificial edginess, empty darkness, predictable rhymes, and overused emotional clichés. Preserve roughness when roughness feels truthful. Every verse must advance the emotional movement. Create a memorable hook. Do not imitate or name existing artists. Return only the five required AISongGenerator.io fields: Title, Lyrics, Styles, Styles to Avoid, and Suggested Tags.`;

app.post('/api/generate-song', async (req, res) => {
  try {
    const data = req.body;
    const { internalInstruction, customInstructions } = data;
    
    let prompt = buildPromptFromParams(data);
    if (customInstructions) {
      prompt += `\n\n--- CUSTOM DIRECTIVES ---\n${customInstructions}`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
      config: {
        systemInstruction: internalInstruction || defaultInternalInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            lyrics: { type: Type.STRING },
            styles: { type: Type.STRING, description: 'Write as a concise production prompt suitable for an AI music generator.' },
            stylesToAvoid: { type: Type.STRING, description: 'Comma-separated description of unwanted traits.' },
            suggestedTags: { type: Type.STRING, description: '8 to 15 concise comma-separated tags.' }
          },
          required: ["title", "lyrics", "styles", "stylesToAvoid", "suggestedTags"]
        }
      }
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Error generating song:', error);
    res.status(500).json({ error: error.message || 'Failed to generate song' });
  }
});

app.post('/api/rewrite', async (req, res) => {
  try {
    const { originalText, command, context, internalInstruction } = req.body;
    
    const prompt = `
Original Lyrics passage to rewrite:
"""
${originalText}
"""

Command/Request: ${command}

Song Context:
${context}

Rewrite the original lyrics passage according to the command, adhering to the core identity rules.
Return ONLY the revised lyrics passage, nothing else. Do not include quotes or markdown blocks unless necessary.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
      config: {
        systemInstruction: internalInstruction || defaultInternalInstruction,
        temperature: 0.7,
      }
    });

    res.json({ result: response.text?.trim() });
  } catch (error: any) {
    console.error('Error rewriting:', error);
    res.status(500).json({ error: error.message || 'Failed to rewrite' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
