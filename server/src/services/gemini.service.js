import { GoogleGenAI } from "@google/genai";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

let aiClient = null;
const getClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    const err = new Error(
      "GEMINI_API_KEY is not set on the server. Add it to your .env file."
    );
    err.statusCode = 500;
    throw err;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
};

// Keep prompts from growing unbounded if someone uploads a huge file
const MAX_SOURCE_CHARS = 18000;

const buildPrompt = ({ topic, difficulty, count, sourceText }) => {
  const base = sourceText
    ? `You are an expert quiz writer. Read the DOCUMENT below carefully and write a multiple-choice quiz based ONLY on its content.

DOCUMENT:
"""
${sourceText.slice(0, MAX_SOURCE_CHARS)}
"""`
    : `You are an expert quiz writer. Write a multiple-choice quiz about the TOPIC: "${topic}".`;

  return `${base}

Requirements:
- Difficulty level: ${difficulty}
- Generate exactly ${count} multiple-choice questions
- Each question must have exactly 4 answer options
- Exactly one option must be correct
- The "answer" field must be an EXACT copy of one of the strings in "options"
- Questions should be clear, unambiguous, and not trivially guessable
- Do not repeat the same question twice
${sourceText ? `- Also infer a short, descriptive topic title (3-6 words) that summarizes what the document is about` : ""}

Respond with ONLY valid JSON, no markdown formatting, no code fences, matching exactly this shape:
{
  ${sourceText ? '"topic": "short descriptive title",' : ""}
  "questions": [
    {
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "answer": "string"
    }
  ]
}`;
};

const extractJson = (rawText) => {
  if (!rawText) throw new Error("Empty response from Gemini");
  let cleaned = rawText.trim();
  // Strip markdown code fences if the model added them anyway
  cleaned = cleaned.replace(/^```(json)?/i, "").replace(/```$/, "").trim();

  // Fallback: grab the outermost { ... } block in case of stray text
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    cleaned = cleaned.slice(start, end + 1);
  }

  return JSON.parse(cleaned);
};

const validateQuestions = (questions, expectedCount) => {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("Gemini did not return any questions");
  }

  const cleaned = questions
    .filter(
      (q) =>
        q &&
        typeof q.question === "string" &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        typeof q.answer === "string" &&
        q.options.includes(q.answer)
    )
    .slice(0, expectedCount);

  if (cleaned.length === 0) {
    throw new Error("Gemini returned questions in an unexpected format");
  }

  return cleaned;
};

/**
 * Generate quiz questions from a plain topic string.
 */
export const generateQuizFromTopic = async ({ topic, difficulty, count }) => {
  const client = getClient();
  const prompt = buildPrompt({ topic, difficulty, count });

  const response = await client.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: { responseMimeType: "application/json" },
  });

  const parsed = extractJson(response.text);
  const questions = validateQuestions(parsed.questions, count);

  return { topic, questions };
};

/**
 * Generate quiz questions from the text content of an uploaded document.
 */
export const generateQuizFromDocument = async ({ sourceText, difficulty, count }) => {
  const client = getClient();
  const prompt = buildPrompt({ sourceText, difficulty, count });

  const response = await client.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: { responseMimeType: "application/json" },
  });

  const parsed = extractJson(response.text);
  const questions = validateQuestions(parsed.questions, count);
  const topic =
    typeof parsed.topic === "string" && parsed.topic.trim()
      ? parsed.topic.trim()
      : "Document Quiz";

  return { topic, questions };
};
