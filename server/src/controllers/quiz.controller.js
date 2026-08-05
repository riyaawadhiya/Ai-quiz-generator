import Quiz from "../models/Quiz.model.js";
import {
  generateQuizFromTopic,
  generateQuizFromDocument,
} from "../services/gemini.service.js";
import { extractTextFromFile, getExtension } from "../utils/fileParser.js";
import { validateExtractedContent } from "../utils/contentValidator.js";

const ALLOWED_DIFFICULTIES = ["Easy", "Medium", "Hard"];
const MIN_COUNT = 1;
const MAX_COUNT = 20;

const sanitizeCount = (count) => {
  const n = Number(count) || 5;
  return Math.min(Math.max(n, MIN_COUNT), MAX_COUNT);
};

const sanitizeDifficulty = (difficulty) =>
  ALLOWED_DIFFICULTIES.includes(difficulty) ? difficulty : "Medium";

// POST /api/quiz/generate
export const generateQuiz = async (req, res, next) => {
  try {
    const { topic, difficulty, count } = req.body;

    if (!topic || !topic.trim()) {
      return res.status(400).json({ success: false, message: "Topic is required" });
    }

    const safeDifficulty = sanitizeDifficulty(difficulty);
    const safeCount = sanitizeCount(count);

    const { questions } = await generateQuizFromTopic({
      topic: topic.trim(),
      difficulty: safeDifficulty,
      count: safeCount,
    });

    const quiz = await Quiz.create({
      topic: topic.trim(),
      difficulty: safeDifficulty,
      source: "topic",
      questions,
    });

    res.status(201).json({ success: true, data: quiz });
  } catch (err) {
    next(err);
  }
};

// POST /api/quiz/generate-from-file
// Expects multipart/form-data with a "file" field (see upload.middleware.js),
// plus "difficulty" and "count" text fields.
export const generateQuizFromFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const { difficulty, count } = req.body;
    const safeDifficulty = sanitizeDifficulty(difficulty);
    const safeCount = sanitizeCount(count);

    // 1. Extract raw text from the uploaded file's buffer (pdf/docx/xlsx/etc.)
    let extractedText;
    try {
      extractedText = await extractTextFromFile(req.file.buffer, req.file.originalname);
    } catch (parseErr) {
      return res.status(422).json({
        success: false,
        message: `Could not extract text from this file: ${parseErr.message}`,
      });
    }

    // 2. Reject empty / near-empty / garbage extractions before calling Gemini
    const check = validateExtractedContent(extractedText);
    if (!check.valid) {
      return res.status(422).json({ success: false, message: check.reason });
    }

    // 3. Generate the quiz from the real extracted content
    const { topic, description, questions, truncated } = await generateQuizFromDocument({
      sourceText: extractedText,
      difficulty: safeDifficulty,
      count: safeCount,
    });

    // 4. Persist only the generated quiz — never the raw file buffer or extracted text
    const quiz = await Quiz.create({
      topic,
      description,
      difficulty: safeDifficulty,
      source: "file",
      sourceFileType: getExtension(req.file.originalname),
      questions,
    });

    res.status(201).json({
      success: true,
      data: quiz,
      meta: { truncated }, // lets the frontend optionally warn "only the first N chars were used"
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/quiz
export const getAllQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ success: true, data: quizzes });
  } catch (err) {
    next(err);
  }
};

// GET /api/quiz/:id
export const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: "Quiz not found" });
    }
    res.status(200).json({ success: true, data: quiz });
  } catch (err) {
    next(err);
  }
};