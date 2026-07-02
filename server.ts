import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase JSON body limit for base64 image uploads
app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Endpoint to analyze character image
app.post("/api/analyze-character", async (req, res) => {
  try {
    const { imageBase64 } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Missing imageBase64 in request body" });
    }

    // Clean base64 prefix if present
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    const promptString = `
      Analyze this character art. It represents a full body character with face, hair, torso, and legs structure.
      Extract the dominant visual elements (colors, styles) to convert it into procedurally-defined RPG pixel art assets.
      Make sure to return the closest matching color hex codes and styles. 
      Do not guess or return invalid styles. Match hair style (short, long, spiky, pony, curly, bald) and clothing styles carefully.
    `;

    const imagePart = {
      inlineData: {
        mimeType: "image/png", // We can accept jpeg/png
        data: base64Data,
      },
    };

    const textPart = {
      text: promptString,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            skinColor: { type: Type.STRING, description: "Hex color representing the character's skin, e.g. #fcd5b5" },
            hairColor: { type: Type.STRING, description: "Hex color representing the character's hair, e.g. #a32222" },
            hairStyle: { type: Type.STRING, description: "The style of the hair. Allowed values: 'short', 'long', 'spiky', 'pony', 'curly', 'bald'" },
            eyeColor: { type: Type.STRING, description: "Hex color representing the character's eyes, e.g. #1a5a80" },
            shirtColor: { type: Type.STRING, description: "Hex color representing the shirt, chest piece or top clothing, e.g. #2c5282" },
            shirtStyle: { type: Type.STRING, description: "The style of the shirt. Allowed values: 'normal', 'armor', 'vest', 'robe'" },
            pantsColor: { type: Type.STRING, description: "Hex color representing the pants or legs clothing, e.g. #2d3748" },
            pantsStyle: { type: Type.STRING, description: "The style of the pants/bottom. Allowed values: 'normal', 'shorts', 'skirt'" },
            shoesColor: { type: Type.STRING, description: "Hex color representing the shoes/boots, e.g. #1a202c" },
            hasAccessory: { type: Type.STRING, description: "Whether the character has an accessory. Allowed values: 'none', 'cape', 'sword_back'" },
            accessoryColor: { type: Type.STRING, description: "Hex color of the accessory (or #000000 if none), e.g. #e53e3e" },
            characterName: { type: Type.STRING, description: "A simple RPG-style name for this character based on their appearance, e.g. 'Eldrin'" },
            description: { type: Type.STRING, description: "A one-sentence summary of the visual details observed in the character art" }
          },
          required: [
            "skinColor", "hairColor", "hairStyle", "eyeColor",
            "shirtColor", "shirtStyle", "pantsColor", "pantsStyle",
            "shoesColor", "hasAccessory", "accessoryColor", "characterName", "description"
          ]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response text received from Gemini");
    }

    const parsedResult = JSON.parse(resultText.trim());
    return res.json(parsedResult);

  } catch (error: any) {
    console.error("Error analyzing character:", error);
    return res.status(500).json({ error: error?.message || "Internal Server Error" });
  }
});

// Setup Vite Dev Server / Static Asset Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
