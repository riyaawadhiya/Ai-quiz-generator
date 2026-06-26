import mongoose from "mongoose";
import Result from "../models/Result.model.js";

// POST /api/result
export const saveResult = async (req, res, next) => {
  try {
    const { quizId, score, totalQuestions, percentage } = req.body;

    if (!quizId || !mongoose.Types.ObjectId.isValid(quizId)) {
      return res.status(400).json({ success: false, message: "Valid quizId is required" });
    }
    if (
      typeof score !== "number" ||
      typeof totalQuestions !== "number" ||
      typeof percentage !== "number"
    ) {
      return res.status(400).json({
        success: false,
        message: "score, totalQuestions and percentage must be numbers",
      });
    }

    const result = await Result.create({ quizId, score, totalQuestions, percentage });
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

// GET /api/result
export const getAllResults = async (req, res, next) => {
  try {
    const results = await Result.find()
      .populate("quizId", "topic difficulty")
      .sort({ createdAt: -1 })
      .limit(50);
    res.status(200).json({ success: true, data: results });
  } catch (err) {
    next(err);
  }
};

// GET /api/result/:id
export const getResultById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid result id" });
    }
    const result = await Result.findById(req.params.id).populate(
      "quizId",
      "topic difficulty questions"
    );
    if (!result) {
      return res.status(404).json({ success: false, message: "Result not found" });
    }
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};
