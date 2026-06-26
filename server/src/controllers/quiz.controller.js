import Quiz from "../models/Quiz.model.js";
import {
  generateQuizFromTopic,
  generateQuizFromDocument,
} from "../services/gemini.service.js";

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
export const generateQuizFromFile = async (req, res, next) => {
  try {
    const { content, difficulty, count } = req.body;

    if (!content || !content.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Document content is required" });
    }

    const safeDifficulty = sanitizeDifficulty(difficulty);
    const safeCount = sanitizeCount(count);

    const { topic, questions } = await generateQuizFromDocument({
      sourceText: content,
      difficulty: safeDifficulty,
      count: safeCount,
    });

    const quiz = await Quiz.create({
      topic,
      difficulty: safeDifficulty,
      source: "file",
      questions,
    });

    res.status(201).json({ success: true, data: quiz });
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
