import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// High-limit body parser for base64 image uploads
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Lazy initializer for Google Gen AI to prevent crash if key is missing on startup
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in the Secrets panel in Google AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. Health API Route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. Chat Analysis Route (Supports Copy-Pasted Text and Image Screenshot Base64 Input)
app.post("/api/analyze", async (req, res) => {
  try {
    const { chatText, imageBase64, mimeType } = req.body;
    const ai = getAiClient();

    let contents: any[] = [];
    let basePrompt = `Analisalah percakapan chat berikut (bisa berupa salinan teks ataupun gambar tangkapan layar chat).
Gunakan gaya bahasa bahasa Indonesia yang kasual, cerdas, seru, dan ramah ala psikolog atau "group therapist" modern untuk generasi muda (Gen Z & Millennials). Jangan kaku, melainkan insightful, kocak, tapi tetap profesional.

Aturan Penting:
1. Sembunyikan atau samarkan nama asli anggota grup demi privasi. Ganti dengan inisial singkat (misal: 'User A', 'U', 'N', 'R') untuk ditampilkan di Personality Map.
2. Identifikasi peran atau kepribadian unik masing-masing anggota (minimal 1 atau maksimal 8 orang paling menonjol) dengan tropes kocak seperti "The Overthinker", "The Hype Man", "The Ghost", "The Drama Starter", "The Typo Queen", "The Silent Observer", dll. Berikan deskripsi lucu dalam Bahasa Indonesia kenapa mereka mendapat peran itu.
3. Vibe Label wajib dipilih secara ketat hanya satu di antara opsi berikut: 'Toxic', 'Overthinking', 'Supportive', 'Chaotic', 'Dead', atau 'Wholesome'.
4. Berikan Tension Level (0-100) dan daftar topik hangat pemicu ketegangan atau miskomunikasi. Jika suasana tenang, masukkan topik utama yang biasa di bahas.
5. Berikan 3 resep tindakan konkret (recipes) yang seru, menghibur, dan langsung bisa diaplikasikan untuk meramaikan kembali atau memperbaiki harmoni grup chat.`;

    if (imageBase64) {
      // Image Multimodal input
      const match = imageBase64.match(/^data:(image\/\w+);base64,(.+)$/);
      const cleanedData = match ? match[2] : imageBase64;
      const finalMimeType = mimeType || (match ? match[1] : "image/png");

      contents = [
        {
          inlineData: {
            mimeType: finalMimeType,
            data: cleanedData,
          },
        },
        {
          text: `${basePrompt}\n\nAnalisis tangkapan layar percakapan chat tersebut. Jika tangkapan layar buram atau sulit dibaca, berikan estimasi analisis terbaik berdasarkan potongan nama atau kata yang terlihat.`,
        },
      ];
    } else {
      // Standard Text input
      if (!chatText || chatText.trim().length < 10) {
        return res.status(400).json({ error: "Percakapan chat harus mengandung minimal 10 karakter untuk dianalisis." });
      }
      contents = [
        {
          text: `${basePrompt}\n\nBerikut teks percakapannya:\n---\n${chatText}\n---`,
        },
      ];
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vibe_score: {
              type: Type.INTEGER,
              description: "Skor vibe grup secara keseluruhan dari 0 hingga 100.",
            },
            vibe_label: {
              type: Type.STRING,
              description: "Label vibe kolektif. Harus salah satu dari: 'Toxic', 'Overthinking', 'Supportive', 'Chaotic', 'Dead', atau 'Wholesome'.",
            },
            vibe_summary: {
              type: Type.STRING,
              description: "Ringkasan vibe grup yang tajam, jenaka, dan menyenangkan dalam Bahasa Indonesia. Maksimal 3 kalimat.",
            },
            members: {
              type: Type.ARRAY,
              description: "Daftar kepribadian anggota yang diidentifikasi secara anonim berdasarkan inisial atau huruf singkat.",
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "Nama inisial pendek dari anggota grup (misal: 'User N', 'S', 'B')",
                  },
                  role: {
                    type: Type.STRING,
                    description: "Tropes peran santai/lucu (misal: 'The Hype Man', 'The Ghost')",
                  },
                  description: {
                    type: Type.STRING,
                    description: "Penjelasan lucu dalam Bahasa Indonesia mengapa mereka mendapat gelar ini.",
                  },
                },
                required: ["name", "role", "description"],
              },
            },
            tension_level: {
              type: Type.INTEGER,
              description: "Tingkat ketegangan di dalam grup berkisar dari 0 (sangat damai/adem) hingga 100 (penuh drama/miskomunikasi).",
            },
            tension_topics: {
              type: Type.ARRAY,
              description: "Daftar topik-topik sensitif atau pembicaraan yang membuat canggung atau menjadi pusat bahasan akhir-akhir ini dalam Bahasa Indonesia.",
              items: { type: Type.STRING },
            },
            recipes: {
              type: Type.ARRAY,
              description: "3 resep aksi konkrit dan lucu dalam Bahasa Indonesia untuk memperbaiki dinamika obrolan.",
              items: { type: Type.STRING },
            },
          },
          required: [
            "vibe_score",
            "vibe_label",
            "vibe_summary",
            "members",
            "tension_level",
            "tension_topics",
            "recipes",
          ],
        },
      },
    });

    const jsonText = response.text?.trim() || "{}";
    const parsedData = JSON.parse(jsonText);
    res.json(parsedData);
  } catch (err: any) {
    console.error("Analysis Error:", err);
    res.status(500).json({ error: err.message || "Gagal menganalisis vibe chat." });
  }
});

// 3. AI Chat Advisor Route
app.post("/api/advisor", async (req, res) => {
  try {
    const { groupContext, chatLog, userQuery } = req.body;
    if (!userQuery) {
      return res.status(400).json({ error: "Pertanyaan saran obrolan wajib diisi." });
    }

    const ai = getAiClient();

    const promptString = `Kamu adalah VibeCheck AI Chat Advisor, seorang "group therapist" gaul, bersahabat, cerdas, dan kocak yang mengerti dinamika chat anak muda di Indonesia.

Konteks Analisis Grup Terakhir:
- Label Vibe: ${groupContext?.vibe_label || "Tidak diketahui"}
- Skor Vibe: ${groupContext?.vibe_score || "0"}/100
- Tingkat Ketegangan: ${groupContext?.tension_level || "0"}/100
- Ringkasan Grup: "${groupContext?.vibe_summary || "Belum ada analisis"}"
${chatLog ? `- Potongan Teks Chat Asli: \n"""\n${chatLog}\n"""` : ""}

Pertanyaan Pengguna tentang Grup Mereka:
"${userQuery}"

Berikan saran, analisis psikologi sosial santai, atau tips taktis yang cerdas, praktis, dan menghibur dalam Bahasa Indonesia untuk membalas chat tersebut, mendinginkan suasana, memancing obrolan, atau keluar dari keheningan grup. Jawab langsung secara ramah dan ringkas (maksimal 200-300 kata). Gunakan emoji sesekali yang seru.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptString,
      config: {
        temperature: 0.85,
      },
    });

    res.json({ advice: response.text });
  } catch (err: any) {
    console.error("Advisor Error:", err);
    res.status(500).json({ error: err.message || "Gagal mengumpulkan saran AI advisor." });
  }
});

// 4. Client Side Routing & Vite Server Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Use vite's middlewares to handle UI requests
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[VibeCheck] Server running at http://localhost:${PORT}`);
  });
}

startServer();
