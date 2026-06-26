import { Router } from "express";
import {
  generateQuiz,
  generateQuizFromFile,
  getQuizById,
  getAllQuizzes,
} from "../controllers/quiz.controller.js";

const router = Router();

router.post("/generate", generateQuiz);
router.post("/generate-from-file", generateQuizFromFile);
router.get("/", getAllQuizzes);
router.get("/:id", getQuizById);

export default router;
