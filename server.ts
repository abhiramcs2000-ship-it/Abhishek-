import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));

const PORT = 3000;

// Initialize Gemini SDK with telemetry User-Agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper to implement delay for retry logic
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper for calling Gemini with automatic retry and fallback to alternate models when under high demand (503)
async function safeGenerateContent(params: {
  contents: any;
  config?: any;
}) {
  const modelsToTry = [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-2.5-pro",
    "gemini-1.5-flash"
  ];
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    // Attempt up to 2 times per model
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`[Gemini API] Attempting "${modelName}" (attempt ${attempt}/2)`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: params.contents,
          config: params.config,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        const errMsg = err.message || "";
        console.error(`[Gemini API] Error on model "${modelName}" (attempt ${attempt}/2):`, errMsg);
        
        // Wait briefly before retrying the same model, but not if we're out of attempts
        if (attempt < 2) {
          await delay(800 * attempt);
        }
      }
    }
  }
  throw lastError || new Error("Failed to generate content with all available models");
}

// 1. AI Smart Search Endpoint
app.post("/api/gemini/search", async (req, res) => {
  const { query, subject } = req.body;
  if (!query) {
    return res.status(400).json({ error: "Query is required" });
  }

  try {
    const prompt = `
      You are an expert tutor preparing a student for an exam. For the subject "${subject || "General Study"}" and the topic/query "${query}", generate a comprehensive, highly structured study guide in markdown format containing exactly:
      
      # SUMMARY
      A clear, simple summary of the topic.
      
      # DETAILED EXPLANATION
      A deep dive into the subject, covering key concepts, mechanisms, and background.
      
      # KEY POINTS & IMPORTANT DEFINITIONS
      Bullet points of absolute critical terms and their exact definitions.
      
      # IMPORTANT FORMULAS (if applicable)
      Any mathematical or conceptual formulas associated with this topic.
      
      # REVISION NOTES
      Highly dense, bulleted bullet points for quick scan before an exam.
      
      # FREQUENTLY ASKED QUESTIONS
      Provide 3 common student FAQs and clear, concise answers.
      
      # PREVIOUS YEAR & EXPECTED QUESTIONS
      Provide 2 realistic past-year style questions and 2 predicted high-probability exam questions for practice.
    `;

    const response = await safeGenerateContent({
      contents: prompt,
    });

    res.json({ content: response.text });
  } catch (error: any) {
    console.error("Gemini Search Error:", error);
    res.status(500).json({ error: error.message || "Failed to fetch study guide" });
  }
});

// 2. AI Notes Generator Endpoint
app.post("/api/gemini/generate-notes", async (req, res) => {
  const { query, noteType, sourceText } = req.body;
  if (!query && !sourceText) {
    return res.status(400).json({ error: "Topic query or text is required" });
  }

  try {
    const prompt = `
      As an elite exam-prep content writer, generate "${noteType || "Revision Notes"}" based on:
      Topic: ${query || "Custom uploaded text"}
      Reference Text: ${sourceText || "None provided"}

      Format the output in clean, readable, professional markdown. Provide headings, bold key terms, use tables if helpful, and include:
      - Core Concepts & Architecture (or logical breakdown)
      - Key Formula/Facts Cheat Sheet
      - High-Yield Exam Memorization Tips
      - "Last Minute" key summary block.
    `;

    const response = await safeGenerateContent({
      contents: prompt,
    });

    res.json({ notes: response.text });
  } catch (error: any) {
    console.error("Gemini Notes Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate notes" });
  }
});

// 3. AI Quiz Generator (Structured Output)
app.post("/api/gemini/generate-quiz", async (req, res) => {
  const { query, subject, difficulty, numQuestions } = req.body;
  const targetDiff = difficulty || "Medium";
  const count = numQuestions || 5;

  try {
    const prompt = `
      Generate an exam-oriented quiz of ${count} questions on the topic "${query || "General Aptitude"}" of subject "${subject || "General Science"}".
      Difficulty: ${targetDiff}.
      Provide a variety of questions (MCQs, True/False, and brief fill-in-the-blank style questions).
    `;

    const response = await safeGenerateContent({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of quiz questions with explanation and options",
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              question: { type: Type.STRING },
              type: { type: Type.STRING, description: "Must be 'mcq', 'boolean', or 'blank'" },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Required for MCQ, list of 4 choices. Leave empty or omit for boolean/blank."
              },
              correctAnswer: { type: Type.STRING, description: "For mcq, must be the exact correct option string. For boolean, 'True' or 'False'. For blank, the exact word/phrase." },
              explanation: { type: Type.STRING, description: "Detailed pedagogical explanation of why this answer is correct." }
            },
            required: ["id", "question", "type", "correctAnswer", "explanation"]
          }
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "[]");
    res.json({ questions: parsed });
  } catch (error: any) {
    console.error("Gemini Quiz Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate quiz" });
  }
});

// 4. AI Flashcards Generator (Structured Output)
app.post("/api/gemini/generate-flashcards", async (req, res) => {
  const { query, count } = req.body;
  const cardCount = count || 6;

  try {
    const prompt = `
      Create a set of ${cardCount} exam-focused flashcards for the topic/subject: "${query || "General Knowledge"}".
      Each card should focus on a highly tested, core concept or key term.
    `;

    const response = await safeGenerateContent({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of flashcards",
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              front: { type: Type.STRING, description: "The term, question, or concept to remember." },
              back: { type: Type.STRING, description: "The definition, concise explanation, or core formula." }
            },
            required: ["id", "front", "back"]
          }
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "[]");
    res.json({ flashcards: parsed });
  } catch (error: any) {
    console.error("Gemini Flashcard Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate flashcards" });
  }
});

// 5. AI Mind Map Generator (Structured Node Tree)
app.post("/api/gemini/generate-mindmap", async (req, res) => {
  const { query } = req.body;

  try {
    const prompt = `
      Create a logical, visual hierarchy mind map for "${query || "Cell Biology"}".
      Generate a hierarchical tree of nodes showing main concepts and sub-branches up to 3 levels deep.
    `;

    const response = await safeGenerateContent({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          description: "Hierarchy mind map tree structure",
          properties: {
            id: { type: Type.STRING },
            label: { type: Type.STRING },
            description: { type: Type.STRING },
            children: {
              type: Type.ARRAY,
              description: "Main branches of the topic",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  description: { type: Type.STRING },
                  children: {
                    type: Type.ARRAY,
                    description: "Sub-concepts",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        label: { type: Type.STRING },
                        description: { type: Type.STRING }
                      },
                      required: ["id", "label"]
                    }
                  }
                },
                required: ["id", "label"]
              }
            }
          },
          required: ["id", "label"]
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    res.json({ mindmap: parsed });
  } catch (error: any) {
    console.error("Gemini Mind Map Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate mind map" });
  }
});

// 6. AI Study Planner (Structured Schedule)
app.post("/api/gemini/generate-planner", async (req, res) => {
  const { examType, examDate, availableHours, syllabusFocus } = req.body;

  try {
    const prompt = `
      Generate a customized, step-by-step Study Plan for a student preparing for "${examType || "SAT/AP/Competitive Exams"}".
      The target exam date is "${examDate || "30 days from now"}".
      The student can study ${availableHours || "3"} hours daily.
      Syllabus/Focus: "${syllabusFocus || "All Core Chapters"}".
      Provide a sequential day-by-day or milestone plan.
    `;

    const response = await safeGenerateContent({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of scheduled days and milestones",
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING, description: "e.g., 'Day 1', 'Day 2', 'Day 3-5'" },
              title: { type: Type.STRING, description: "Focus Area / Goal" },
              topics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Bullet points of sub-topics to complete"
              },
              duration: { type: Type.STRING, description: "Recommended study duration (e.g. 2 hours)" },
              milestone: { type: Type.STRING, description: "Milestone checklist item (e.g. Complete practice quiz, Memorize key formulas)" }
            },
            required: ["day", "title", "topics", "duration", "milestone"]
          }
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "[]");
    res.json({ planner: parsed });
  } catch (error: any) {
    console.error("Gemini Planner Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate study planner" });
  }
});

// 7. AI Doubt Solver Endpoint
app.post("/api/gemini/solve-doubt", async (req, res) => {
  const { doubtText, explanationStyle } = req.body;
  if (!doubtText) {
    return res.status(400).json({ error: "Doubt text is required" });
  }

  const styleInstruction = explanationStyle === "beginner" 
    ? "Provide a highly accessible, analogical, beginner-friendly explanation." 
    : explanationStyle === "rigorous" 
    ? "Provide a rigorous, mathematical/logical step-by-step breakdown using formulas and precise terms." 
    : "Provide a direct, exam-focused response showing shortcut methods and common test traps.";

  try {
    const prompt = `
      You are an elite academic tutor. Solve the following student doubt:
      "${doubtText}"

      Style Instruction: ${styleInstruction}

      Provide your answer in clean markdown, containing:
      - **The Solution**: Absolute clear, direct answer.
      - **Step-by-Step Explanation**: Walk through the logic meticulously.
      - **Alternative Methods / Short Cuts**: How to solve this quickly in an exam.
      - **Common Mistakes / Pitfalls**: What students usually get wrong on this exact topic.
    `;

    const response = await safeGenerateContent({
      contents: prompt,
    });

    res.json({ answer: response.text });
  } catch (error: any) {
    console.error("Gemini Doubt Solver Error:", error);
    res.status(500).json({ error: error.message || "Failed to solve doubt" });
  }
});

// 8. Previous Year Paper Analyzer Endpoint
app.post("/api/gemini/analyze-paper", async (req, res) => {
  const { subject, paperYear, textSample } = req.body;

  try {
    const prompt = `
      You are an expert Paper Analyst specializing in "${subject || "General Board/Competitive Exams"}" exams. 
      Analyze the following past year exam paper sample or topic details:
      "${textSample || "Physics mechanics, Thermodynamics, Optics"}"
      Year reference: ${paperYear || "Previous Years"}

      Generate a comprehensive report in clean Markdown detailing:
      - **Extracted Core Questions / Categories**
      - **Repeated Trends & Concepts**: What concepts appear repeatedly across years.
      - **Expected High Probability Questions**: Predict 3 highly likely questions for the upcoming exam based on the trends.
      - **Practice Strategy & Recommended Focus Topics**: Actionable steps for the student to master these recurring themes.
    `;

    const response = await safeGenerateContent({
      contents: prompt,
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Gemini Paper Analyzer Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze paper" });
  }
});

// Vite Middleware & Production Setup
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
    console.log(`ExamAI custom server running on port ${PORT}`);
  });
}

startServer();
