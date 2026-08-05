import { Router } from "express";
import {
  generateQuiz,
  generateQuizFromFile,
  getQuizById,
  getAllQuizzes,
} from "../controllers/quiz.controller.js";
import { handleUpload } from "../middleware/upload.middleware.js";

const router = Router();

router.post("/generate", generateQuiz);
router.post("/generate-from-file", handleUpload, generateQuizFromFile);
router.get("/", getAllQuizzes);
router.get("/:id", getQuizById);

export default router;